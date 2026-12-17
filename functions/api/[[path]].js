import {createAssistantHandler} from '../_lib/assistant.mjs';
import knowledge from '../_lib/knowledge.mjs';
import {publicOrigin, previewOrigins} from '../_lib/config.mjs';
const handle = createAssistantHandler({loadKnowledge:async()=>knowledge});
export const onRequest = ({request, env}) => {
  const origin = new URL(request.url).origin;
  // Only this exact deployment and its verified branch alias can use a
  // preview's bindings. Production retains its configured origin.
  const activeOrigin = previewOrigins.includes(origin) ? origin : env.PUBLIC_ORIGIN || publicOrigin;
  return handle(request, {...env, PUBLIC_ORIGIN: activeOrigin});
};
