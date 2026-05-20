import { BaasLogManager, CONTEXT_REST, RestContext } from "@baas/baas-commons";
import { Inject, Injectable } from "@nestjs/common";
import { Context, Tool } from "@rekog/mcp-nest";
import { z } from "zod";

@Injectable()
export class ActivationPolicyTool {
  private static readonly logger = BaasLogManager.getLogger(ActivationPolicyTool.name);
  
  /** The BaaS context for API client access. */
  @Inject(CONTEXT_REST) protected readonly context: RestContext;
  
  constructor() {}

////////////////////////////////////////////////////////////////////
/// Schema definition
///////////////////////////////////////////////////////////////////

private static readonly ACtivationPolicyNameSchema = z.object({
  name: z.string(),
});


private static readonly FilterAttributeSchema = z.object({
  name: z.string(),
});


private static readonly NounSchema = z.object({
  name: z.string(),
});


private static readonly NounAttributeSchema = z.object({
  refName: z.string(),
  dataType: z.string(),
  name: z.string(),
  path: z.string(),
  parentPathForFiltering: z.string().optional(),
  excluded: z.boolean(),
  filterAttributes: z.array(ActivationPolicyTool.FilterAttributeSchema).optional().default([]),
  noun: z.string(),
});


private static readonly MappingSchema = z.object({
  variableName: z.string(),
  nounAttribute: z.string(),
});



private static readonly ActivationPolicySchema = z.object({
  // ✅ default false
  archived: z.boolean().optional().default(false),
  author: z.string(),
  condition: z.string().optional(),
  // ✅ default false
  conditionalNounRelations: z.boolean().optional().default(false),
  description: z.string(),
  distributionComplexity: z.enum(["Simple"]),
  monitorType: z.enum(["ACTIVATIONPOLICY"]),
  policyType: z.enum(["START_WORKFLOW"]),
  lastUpdated: z.string().datetime(),
  maxEscalationLevel: z.number().int(),
  name: ActivationPolicyTool.ACtivationPolicyNameSchema,
  rule: z.string(),
  tenant: z.string(),
  workflowMajorVersion: z.number().int(),
  workflowName: z.string().optional(),
  alertMessages: z.array(z.any()).optional().default([]),
  nouns: z.array(ActivationPolicyTool.NounSchema).optional().default([]),
  nounAttributes: z.array(ActivationPolicyTool.NounAttributeSchema).optional().default([]),
  nounRelations: z.array(z.any()).optional().default([]),
  distributionItems: z.array(z.any()).optional().default([]),
  escalations: z.array(z.any()).optional().default([]),
  inputMappings: z.array(ActivationPolicyTool.MappingSchema).optional().default([]),
  trees: z.array(z.any()).optional().default([]),
  outputMappings: z.array(ActivationPolicyTool.MappingSchema).optional().default([]),
  views: z.array(z.any()).optional().default([]),
  authorizations: z.array(z.any()).optional().default([]),
});





  /**
   * Retrieves the complete definition of a activation policy.
   * @param mcpContext Contains the activation policy name
   * @returns Full activation policy definition including variables, views, and flow parts
   */
  @Tool({
    name: "get-activationPolicy",
    description: "Get an activation policy details",
    parameters: ActivationPolicyTool.ACtivationPolicyNameSchema,
  })
  async getActivationPolicy(mcpContext: Context) {
    const ap_name = mcpContext["name"];

    try {
      const path = `/IONSERVICES/process/model/v1/activationpolicies/${ap_name}`;
      const response = await this.context.apiClient.createRequest().get(path, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });
      ActivationPolicyTool.logger.info("API proxy call getActivationPolicy was successful.");
      return {
        content: [
          { type: "text", text: JSON.stringify(response.data, null, 2) },
        ],
      };
    } catch (error) {
      ActivationPolicyTool.logger.error("API proxy call getActivationPolicy failed.", error);
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }


}