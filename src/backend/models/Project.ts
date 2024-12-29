import mongoose from 'mongoose';
import { toJSONPlugin } from 'src/backend/models/plugins';
import { preSaveProject } from 'src/backend/models/plugins/paywallHook';

import { projectSchema as ProjectSchema } from 'src/backend/models/Project/projectSchema';

toJSONPlugin(ProjectSchema);
preSaveProject(ProjectSchema);

mongoose.model('Project', ProjectSchema);

export const projectSchema = ProjectSchema;
