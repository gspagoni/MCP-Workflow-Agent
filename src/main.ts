import { Handlers } from "@baas/baas-runtime";
import * as restExports from "./exports/rest-exports";
// Add default exports from baas-runtime
export {
awsRestHandler,
awsStorageHandler,
awsScheduledHandler,
awsQueueHandler,
azureRestHandler,
azureStorageHandler,
azureScheduledHandler,
azureQueueHandler,
azureQueueEOHandler
}
 from "@baas/baas-runtime";
let storageExports = null;
let scheduledExports = null;
let queueExports = null;
let graphqlExports = null;
// Initializes all BaaS handlers
Handlers.initialize(restExports, storageExports, scheduledExports, queueExports, graphqlExports);
