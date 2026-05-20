import { BaasLogManager, CONTEXT_REST, RestContext } from "@baas/baas-commons";
import { Inject, Injectable } from "@nestjs/common";
import { Context, Tool } from "@rekog/mcp-nest";
import { z } from "zod";

@Injectable()
export class ScriptTool {
  private static readonly logger = BaasLogManager.getLogger(ScriptTool.name);
  
  /** The BaaS context for API client access. */
  @Inject(CONTEXT_REST) protected readonly context: RestContext;
  
  constructor() {}


////////////////////////////////////////////////////////////////////
/// Schema definition
///////////////////////////////////////////////////////////////////

// Schema for Variable
 private static readonly VariableSchema = z.object({
  name: z.string(),
  type: z.enum(["INTEGER", "STRING", "BINARY", "BOOLEAN", "NUMBER"]),
  description: z.string().optional(),
  fileName: z.string().optional(),
});

// Schema for Library
private static readonly LibrarySchema = z.object({
  name: z.string(),
  version: z.string(),
});

// Schema for script body
private static readonly ScriptSchema = z.object({
  name: z.string().optional(),
  description: z.string().optional().default("GenAI description"),
  documentation: z.string().optional().default("GenAI documentation"),
  scriptCode: z.string().optional().default("Script here"),
  status: z.enum(["DRAFT", "APPROVED"]).optional().default("DRAFT"),
  inputVariables: z.array(ScriptTool.VariableSchema).optional(),
  outputVariables: z.array(ScriptTool.VariableSchema).optional(),
  usedLibraries: z.array(ScriptTool.LibrarySchema).optional(),
});

// Schema for script name parameter
  private static readonly scriptNameSchema = z.object({
    name: z.string(),
  });


  /**
   * Get script details.
   * @returns Script definiton
   */
  @Tool({
    name: "get-script",
    description: "Returns the script definition",
    parameters: ScriptTool.scriptNameSchema,
  })
  async getScript(mcpContext: Context) {
    const script_name = mcpContext["name"];

    try {
      const path = `/IONSERVICES/scriptingservice/model/v1/scripts/${script_name}`;
      const response = await this.context.apiClient.createRequest().get(path, {
        headers: {
          Accept: "application/json",
        },
      });
      ScriptTool.logger.info("API proxy call getScript was successful.");
      return {
        content: [
          { type: "text", text: JSON.stringify(response.data, null, 2) },
        ],
      };
    } catch (error) {
      ScriptTool.logger.error("API proxy call getScript failed.", error);
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }

  /**
   * Approve script.
   * @returns status code 200 or 404 if the scripts are already approved
   */
  @Tool({
    name: "approve-script",
    description: "Returns the script definition",
    parameters: ScriptTool.scriptNameSchema,
  })
  async approveScript(mcpContext: Context) {
    const script_name = mcpContext["name"];

    try {
      const path = `/IONSERVICES/scriptingservice/model/v1/scripts/${script_name}/approve`;
      const response = await this.context.apiClient.createRequest().put(path, {
        headers: {
          Accept: "application/json",
        },
      });
      ScriptTool.logger.info("API proxy call approveScript was successful.");
      return {
        content: [
          { type: "text", text: JSON.stringify(response.data, null, 2) },
        ],
      };
    } catch (error) {
      ScriptTool.logger.error("API proxy call approveScript failed.", error);
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }

  /**
   * Create script.
   * @returns the script definition
   */
  @Tool({
    name: "create-script",
    description: "Returns the script definition",
    parameters: ScriptTool.ScriptSchema,
  })
  async createScript(mcpContext: Context) {
    // Parse input and apply default values using Zod schema
    const parseResult = ScriptTool.ScriptSchema.safeParse(mcpContext);
    
    if (!parseResult.success) {
      ScriptTool.logger.error("Validation failed:", parseResult.error);
      return {
        content: [{ 
          type: "text", 
          text: `Validation Error: ${JSON.stringify(parseResult.error.format(), null, 2)}` 
        }],
        isError: true,
      };
    }

    const parsedData = parseResult.data;

    // Build the complete request body with all required fields
    const body = {
      name:parsedData.name,
      description:parsedData.description || "",
      documentation:parsedData.documentation || "",
      scriptCode:parsedData.scriptCode || "",
      inputVariables:parsedData.inputVariables || [],
      outputVariables:parsedData.outputVariables || [],
      usedLibraries:parsedData.usedLibraries || [] 
    };

    try {
      ScriptTool.logger.info(`Creating Script with body: ${JSON.stringify(body, null, 2)}`);
      const path = `/IONSERVICES/scriptingservice/model/v1/scripts`;
      const response = await this.context.apiClient
      .createRequest()
      .post(path, body,{
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
      });
      ScriptTool.logger.info("API proxy call createScript was successful.");
      return {
        content: [
          { type: "text", text: JSON.stringify(response.data, null, 2) },
        ],
      };
    } catch (error) {
      ScriptTool.logger.error("API proxy call createScript failed.", error);
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }

  /**
   * Update script.
   * @returns the updated script definition
   */
  @Tool({
    name: "update-script",
    description: "Returns the updated script definition",
    parameters: ScriptTool.ScriptSchema,
  })
  async updateScript(mcpContext: Context) {
    // Parse input and apply default values using Zod schema
    const parseResult = ScriptTool.ScriptSchema.safeParse(mcpContext);
    
    if (!parseResult.success) {
      ScriptTool.logger.error("Validation failed:", parseResult.error);
      return {
        content: [{ 
          type: "text", 
          text: `Validation Error: ${JSON.stringify(parseResult.error.format(), null, 2)}` 
        }],
        isError: true,
      };
    }

    const parsedData = parseResult.data;
    const script_name = parsedData.name;

    // Build the complete request body with all required fields
    const body = {
      description: parsedData.description || "",
      documentation: parsedData.documentation || "",
      scriptCode: parsedData.scriptCode || "",
      inputVariables:parsedData.inputVariables || [],
      outputVariables: parsedData.outputVariables || [],
      usedLibraries:parsedData.usedLibraries || [] 
    };

    try {
      const path = `/IONSERVICES/scriptingservice/model/v1/scripts/${script_name}`;
      const response = await this.context.apiClient
      .createRequest()
      .put(path, body,{
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
      });
      ScriptTool.logger.info("API proxy call updateScript was successful.");
      return {
        content: [
          { type: "text", text: JSON.stringify(response.data, null, 2) },
        ],
      };
    } catch (error) {
      ScriptTool.logger.error("API proxy call updateScript failed.", error);
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }

  /**
   * Delete script.
   * @returns delete script result
   */
  @Tool({
    name: "delete-script",
    description: "Returns delete script result",
    parameters: ScriptTool.scriptNameSchema,
  })
  async deleteScript(mcpContext: Context) {
    const script_name = mcpContext["name"];

    try {
      const path = `/IONSERVICES/scriptingservice/model/v1/scripts/${script_name}`;
      const response = await this.context.apiClient.createRequest().delete(path, {
        headers: {
          Accept: "application/json",
        },
      });
      ScriptTool.logger.info("API proxy call deleteScript was successful.");
      return {
        content: [
          { type: "text", text: JSON.stringify(response.data, null, 2) },
        ],
      };
    } catch (error) {
      ScriptTool.logger.error("API proxy call deleteScript failed.", error);
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }

}