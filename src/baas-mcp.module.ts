import { Module } from "@nestjs/common";
import { McpModule, McpTransportType } from "@rekog/mcp-nest";
import { IonTool } from "./tools/ion.tool";
import { ScriptTool } from "./tools/script.tool";
import { ActivationPolicyTool } from "./tools/activation.policy.tool";
import { IfsTool } from "./tools/ifs.tool";

@Module({
  imports: [
    McpModule.forRoot({
      name: "baas-mcp-server",
      version: "1.0.0",
      transport: McpTransportType.STREAMABLE_HTTP,
      mcpEndpoint: "mcp/server/api/v2/mcp",
      capabilities: {
        tools: {},
        resources: {},
        prompts: {},
      },
      streamableHttp: {
        enableJsonResponse: true,
        sessionIdGenerator: undefined,
        statelessMode: true,
      },
    }),
  ],
  providers: [IonTool,ScriptTool,ActivationPolicyTool,IfsTool],
})
export class BaasMcpModule {}
