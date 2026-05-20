import { BaasLogManager, CONTEXT_REST, RestContext } from "@baas/baas-commons";
import { Inject, Injectable } from "@nestjs/common";
import { Context, Tool } from "@rekog/mcp-nest";
import { z } from "zod";

@Injectable()
export class IfsTool {
  private static readonly logger = BaasLogManager.getLogger(IfsTool.name);
  
  /** The BaaS context for API client access. */
  @Inject(CONTEXT_REST) protected readonly context: RestContext;
  
  constructor() {}

////////////////////////////////////////////////////////////////////
/// Schema definition
///////////////////////////////////////////////////////////////////

private static readonly IFSEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Invalid email format")
    .describe("Email address to look up in IFS"),
});





  /**
   * Retrieves the ifs.personId given an email address.
   * @param mcpContext Contains the email address
   * @returns ifs.personId
   */
  @Tool({
    name: "get-ifsPersonId",
    description: "Get the ifsPersonId",
    parameters: IfsTool.IFSEmailSchema,
  })
  async getIFSPersonId(mcpContext: Context) {
    // Validate input (also enforces email format) at runtime as a safety net.
    const parseResult = IfsTool.IFSEmailSchema.safeParse(mcpContext);
    if (!parseResult.success) {
      const message = parseResult.error.issues
        .map((i) => `${i.path.join(".") || "input"}: ${i.message}`)
        .join("; ");
      IfsTool.logger.warn(
        `getIFSPersonId validation failed: ${message}`
      );
      return {
        content: [
          {
            type: "text",
            text: `Validation Error: ${message}`,
          },
        ],
        isError: true,
      };
    }

    const { email } = parseResult.data;
    const body = { email };

    try {
      // === First call: resolve email -> internal user id ===
      const lookupPath = `/ifsservice/usermgt/v2/users/search/identity2byemail`;
      const lookupResponse = await this.context.apiClient
        .createRequest()
        .post(lookupPath, body, {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        });

      // Extract the person id from the first user in the userlist
      const userId: string | undefined =
        lookupResponse.data?.response?.userlist?.[0]?.id;

      if (!userId) {
        IfsTool.logger.warn(
          `API proxy call getIFSPersonId returned no id for email '${email}'.`
        );
        return {
          content: [
            {
              type: "text",
              text: `No user id found for email '${email}'.`,
            },
          ],
          isError: true,
        };
      }

      IfsTool.logger.info(
        `First IFS lookup successful. userId='${userId}' for email='${email}'.`
      );

      // === Second call: enrich user details and read ifsPersonId ===
      const detailsPath = `/ifsservice/usermgt/v2/users/me/search/userlistbyids`;
      const detailsBody = {
        userIdentifiers: [{ id: userId }],
        includeProfilePicture: false,
      };
      const detailsResponse = await this.context.apiClient
        .createRequest()
        .post(detailsPath, detailsBody, {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        });

      const ifsPersonId: string | undefined =
        detailsResponse.data?.response?.userlist?.[0]?.ifsPersonId;

      if (!ifsPersonId) {
        IfsTool.logger.warn(
          `Second IFS lookup returned no ifsPersonId for userId='${userId}'.`
        );
        return {
          content: [
            {
              type: "text",
              text: `No ifsPersonId found for email '${email}'.`,
            },
          ],
          isError: true,
        };
      }

      IfsTool.logger.info(
        `API proxy call getIFSPersonId was successful. ifsPersonId='${ifsPersonId}'.`
      );
      return {
        ifsPersonId,
        content: [{ type: "text", text: ifsPersonId }],
      };
    } catch (error) {
      IfsTool.logger.error("API proxy call getIFSPersonId failed.", error);
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }


}