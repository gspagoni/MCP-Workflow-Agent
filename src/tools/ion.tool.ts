import { BaasLogManager, CONTEXT_REST, RestContext } from "@baas/baas-commons";
import { Inject, Injectable } from "@nestjs/common";
import { Context, Tool } from "@rekog/mcp-nest";
import { z } from "zod";

/**
 * IonTool provides MCP tools for managing ION workflows.
 * Supports workflow lifecycle operations including create, read, update, delete, activate, and deactivate.
 */
@Injectable()
export class IonTool {
  private static readonly logger = BaasLogManager.getLogger(IonTool.name);
  
  /** The BaaS context for API client access. */
  @Inject(CONTEXT_REST) protected readonly context: RestContext;
  
  constructor() {}

  /**
   * Lists all active workflows in the system.
   * @returns Array of active workflow definitions
   */
  @Tool({
    name: "list-active-workflow",
    description: "Returns the list of active workflow",
  })
  async listActiveWorkflow(mcpContext: Context) {
    try {
      const path = "/IONSERVICES/process/application/v1/workflow/interface";
      const response = await this.context.apiClient.createRequest().get(path, {
        headers: {
          Accept: "application/json",
        },
      });
      IonTool.logger.info("API proxy call was successful.");
      return {
        content: [
          { type: "text", text: JSON.stringify(response.data, null, 2) },
        ],
      };
    } catch (error) {
      IonTool.logger.error("API proxy call failed.", error);
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }

  // Schema for workflow input parameters
  private static readonly workflowParametersSchema = z.object({
    name: z.string(),
    dataType: z.string(),
    value: z.string(),
  });

  // Schema for starting a workflow instance
  private static readonly startWorkflowRequestSchema = z.object({
    workflowName: z.string(),
    instanceName: z.string(),
    inputVariables: z.array(IonTool.workflowParametersSchema),
  });

  /**
   * Starts a new workflow instance with the provided parameters.
   * @param mcpContext Contains workflowName, instanceName, and inputVariables
   * @returns Workflow instance details
   */
  @Tool({
    name: "start-workflow",
    description: "Start a workflow",
    parameters: IonTool.startWorkflowRequestSchema,
  })
  async startWorkflow(mcpContext: Context) {
    const body = mcpContext;

    try {
      const path =
        "/IONSERVICES/process/application/v1/workflow/start?logicalId=lid://infor.iondesk.1";
      const response = await this.context.apiClient
        .createRequest()
        .post(path, body, {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        });
      IonTool.logger.info("API proxy call start-workflow was successful.");
      return {
        content: [
          { type: "text", text: JSON.stringify(response.data, null, 2) },
        ],
      };
    } catch (error) {
      IonTool.logger.error("API proxy call start-workflow failed.", error);
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }

  // Schema for workflow name parameter
  private static readonly workflowNameSchema = z.object({
    name: z.string(),
  });

  /**
   * Activates a workflow, making it available for execution.
   * @param mcpContext Contains the workflow name
   * @returns Activation status
   */
  @Tool({
    name: "activate-workflow",
    description: "Activate a workflow",
    parameters: IonTool.workflowNameSchema,
  })
  async activateWorkflow(mcpContext: Context) {
    const wf_name = mcpContext["name"];

    try {
      const path = `/IONSERVICES/process/model/v1/workflows/${wf_name}/activate`;
      const response = await this.context.apiClient.createRequest().put(path, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });
      IonTool.logger.info("API proxy call activate-workflow was successful.");
      return {
        content: [
          { type: "text", text: JSON.stringify(response.statusText, null, 2) },
        ],
      };
    } catch (error) {
      IonTool.logger.error("API proxy call activate-workflow failed.", error);
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }

  /**
   * Deactivates a workflow, preventing new instances from being started.
   * @param mcpContext Contains the workflow name
   * @returns Deactivation status
   */
  @Tool({
    name: "deactivate-workflow",
    description: "Deactivate a workflow",
    parameters: IonTool.workflowNameSchema,
  })
  async deactivateWorkflow(mcpContext: Context) {
    const wf_name = mcpContext["name"];

    try {
      const path = `/IONSERVICES/process/model/v1/workflows/${wf_name}/deactivate`;
      const response = await this.context.apiClient.createRequest().put(path, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });
      IonTool.logger.info("API proxy call deactivate-workflow was successful.");
      return {
        content: [
          { type: "text", text: JSON.stringify(response.statusText, null, 2) },
        ],
      };
    } catch (error) {
      IonTool.logger.error("API proxy call deactivate-workflow failed.", error);
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }

  /**
   * Retrieves the complete definition of a workflow.
   * @param mcpContext Contains the workflow name
   * @returns Full workflow definition including variables, views, and flow parts
   */
  @Tool({
    name: "get-workflow",
    description: "Get a workflow details",
    parameters: IonTool.workflowNameSchema,
  })
  async getWorkflow(mcpContext: Context) {
    const wf_name = mcpContext["name"];

    try {
      const path = `/IONSERVICES/process/model/v1/workflows/${wf_name}`;
      const response = await this.context.apiClient.createRequest().get(path, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });
      IonTool.logger.info("API proxy call getWorkflow was successful.");
      return {
        content: [
          { type: "text", text: JSON.stringify(response.data, null, 2) },
        ],
      };
    } catch (error) {
      IonTool.logger.error("API proxy call getWorkflow failed.", error);
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }

///////////////////////////////////////////////////////////////////
// Schema definitions - ordered from simple to complex
// These schemas define the structure for workflow creation/update
//////////////////////////////////////////////////////////////////  

/**
 * Schema for workflow variables.
 * Variables can be used to store and pass data within the workflow.
 */
private static readonly VariableSchema = z.object({
  name: z.string().describe("Variable name"),
  dataType: z.enum([
    "STRING",
    "INTEGER",
    "BOOLEAN",
    "DECIMAL",
    "DATE",
  ]).describe("Data type of the variable"),
  initialValue: z.string().default("").describe("Initial value"),
  workflowInput: z.boolean().default(false).describe("Is workflow input"),
  workflowOutput: z.boolean().default(false).describe("Is workflow output"),
  useValue: z.boolean().default(false).describe("Use value flag"),
});

/**
 * Schema for task parameters.
 * Parameters define the input fields for user tasks.
 */
private static readonly ParameterSchema = z.object({
  variable: z.string().describe("Variable name"),
  label: z.string().describe("Parameter label"),
  readOnly: z.boolean().describe("Read only flag"),
  sequenceNumber: z.number().describe("Sequence number"),
  completionProperty: z.string().describe("Completion property"),
  labels: z.array(z.string()).describe("Labels array"),
});

/**
 * Schema for workflow distribution items.
 * Defines how tasks are distributed to users or groups.
 */
private static readonly WorkflowDistributionItemSchema = z.object({
  name: z.string().describe("Distribution item name"),
  distributionType: z.string().describe("Distribution type"),
  description: z.string().describe("Description"),
  sendEmail: z.boolean().describe("Send email flag"),
});

/**
 * Schema for user task flow parts.
 * Represents a single task step in the workflow.
 */
private static readonly FlowPartUserTaskSchema = z.object({
  _type: z.literal("usertask").describe("Flow part type"),
  sequenceNumber: z.number().describe("Sequence number"),
  name: z.string().describe("Task name"),
  parallel: z.boolean().default(false).describe("Parallel execution flag"),
  priority: z.string().describe("Task priority"),
  taskMessage: z.string().describe("Task message"),
  taskActionType: z.string().optional().default("StandardAction").describe("Task action type"),
  userTaskType: z.string().describe("User task type (USER_TASK | NOTIFICATION)"),
  maxEscalationLevel: z.number().default(1).describe("Max escalation level"),
  distributionComplexity: z.string().optional().default("Simple").describe("Distribution complexity"),
  propagateNotes: z.boolean().default(false).describe("Propagate notes flag"),
  parameters: z.array(IonTool.ParameterSchema).optional().default([]).describe("Task parameters"),
  workflowDistributionItems: z.array(IonTool.WorkflowDistributionItemSchema).optional().default([]).describe("Distribution items"),
  taskMessages: z.array(z.any()).optional().default([]).describe("Task messages"),
  actionButtons: z.array(z.any()).optional().default([]).describe("Action buttons"),
  workflowDecisionTables: z.array(z.any()).optional().default([]).describe("Decision tables"),
  userTaskEscalations: z.array(z.any()).optional().default([]).describe("Escalations"),
});

/**
 * Schema for sequential flow definition.
 * Contains the ordered list of flow parts (tasks) in the workflow.
 */
private static readonly sequentialFlowSchema = z.object({
  sequenceNumber: z.number().default(0).describe("Flow sequence number"),
  //flowParts: z.array(IonTool.FlowPartUserTaskSchema).describe("Flow parts (tasks)"),
  flowParts:z.array(z.any()).describe("Flow parts (tasks|script)"),
});

/**
 * Schema for creating or updating a workflow.
 * Contains all necessary fields to define a complete workflow.
 */
private static readonly createUpdateWorkflowRequestSchema = z.object({
  name: z.string().describe("The name of the workflow"),
  description: z.string().default("Created by GenAI").describe("The description of the workflow"),
  tenant: z.string().describe("Tenant name"),
  variables: z.array(IonTool.VariableSchema).optional().default([]).describe("Workflow variables"),
  views: z.array(z.any()).optional().default([]).describe("Workflow views"),
  trees: z.array(z.any()).optional().default([]).describe("Workflow trees"),
  sequentialFlow: IonTool.sequentialFlowSchema.describe("Sequential flow definition"),
});

///////////////////////////////////////////////////////////////////
// End Schema definitions
//////////////////////////////////////////////////////////////////  

  /**
   * Creates a new workflow with the provided definition.
   * Uses Zod schema validation to apply defaults and validate input.
   * @param mcpContext Workflow definition including name, description, variables, and flow parts
   * @returns Created workflow details
   */
  @Tool({
    name: "create-workflow",
    description: "Create a new workflow",
    parameters: IonTool.createUpdateWorkflowRequestSchema,
  })
  async createWorkflow(mcpContext: Context) {
    // Parse input and apply default values using Zod schema
    const parseResult = IonTool.createUpdateWorkflowRequestSchema.safeParse(mcpContext);
    
    if (!parseResult.success) {
      IonTool.logger.error("Validation failed:", parseResult.error);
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
      variables: parsedData.variables || [],
      views: parsedData.views || [],
      trees: parsedData.trees || [],
      sequentialFlow: parsedData.sequentialFlow,
      name: parsedData.name,
      description: parsedData.description || "Created by GenAI",
      tenant: parsedData.tenant
    };

    try {
      IonTool.logger.info(`Creating workflow with body: ${JSON.stringify(body, null, 2)}`);
      const path = "/IONSERVICES/process/model/v1/workflows";
      
      const response = await this.context.apiClient
        .createRequest()
        .post(path, body, {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        });
      IonTool.logger.info("API proxy call createWorkflow was successful.");
      return {
        content: [
          { type: "text", text: JSON.stringify(response.data, null, 2) },
        ],
      };
    } catch (error) {
      IonTool.logger.error("API proxy call createWorkflow failed.", error);
      return {
        content: [{ 
          type: "text", 
          text: `Error: ${error.message}\nDetails: ${JSON.stringify(error.response?.data || {}, null, 2)}` 
        }],
        isError: true,
      };
    }
  }

  /**
   * Updates an existing workflow with the provided definition.
   * Uses Zod schema validation to apply defaults and validate input.
   * @param mcpContext Workflow definition including name, description, variables, and flow parts
   * @returns Updated workflow details
   */
  @Tool({
    name: "update-workflow",
    description: "Update an existing workflow",
    parameters: IonTool.createUpdateWorkflowRequestSchema,
  })
  async updateWorkflow(mcpContext: Context) {
    // Parse input and apply default values using Zod schema
    const parseResult = IonTool.createUpdateWorkflowRequestSchema.safeParse(mcpContext);
    
    if (!parseResult.success) {
      IonTool.logger.error("Validation failed:", parseResult.error);
      return {
        content: [{ 
          type: "text", 
          text: `Validation Error: ${JSON.stringify(parseResult.error.format(), null, 2)}` 
        }],
        isError: true,
      };
    }

    const parsedData = parseResult.data;
    const wf_name = parsedData.name;
    
    // Build the complete request body with all required fields
    const body = {
      variables: parsedData.variables || [],
      views: parsedData.views || [],
      trees: parsedData.trees || [],
      sequentialFlow: parsedData.sequentialFlow,
      name: parsedData.name,
      description: parsedData.description || "Created by GenAI",
      tenant: parsedData.tenant
    };

    try {
      IonTool.logger.info(`Updating workflow with body: ${JSON.stringify(body, null, 2)}`);
      const path = `/IONSERVICES/process/model/v1/workflows/${wf_name}`;
      const response = await this.context.apiClient
        .createRequest()
        .put(path, body, {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        });
      IonTool.logger.info("API proxy call updateWorkflow was successful.");
      return {
        content: [
          { type: "text", text: JSON.stringify(response.data, null, 2) },
        ],
      };
    } catch (error) {
      IonTool.logger.error("API proxy call updateWorkflow failed.", error);
      return {
        content: [{ 
          type: "text", 
          text: `Error: ${error.message}\nDetails: ${JSON.stringify(error.response?.data || {}, null, 2)}` 
        }],
        isError: true,
      };
    }
  }

  /**
   * Deletes a workflow from the system.
   * @param mcpContext Contains the workflow name
   * @returns Deletion confirmation
   */
  @Tool({
    name: "delete-workflow",
    description: "Delete a workflow",
    parameters: IonTool.workflowNameSchema,
  })
  async deleteWorkflow(mcpContext: Context) {
    const wf_name = mcpContext["name"];

    try {
      const path = `/IONSERVICES/process/model/v1/workflows/${wf_name}`;
      const response = await this.context.apiClient.createRequest().delete(path, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });
      IonTool.logger.info("API proxy call deleteWorkflow was successful.");
      return {
        content: [
          { type: "text", text: JSON.stringify(response.data, null, 2) },
        ],
      };
    } catch (error) {
      IonTool.logger.error("API proxy call deleteWorkflow failed.", error);
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }
}
