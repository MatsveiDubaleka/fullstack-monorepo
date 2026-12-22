import handler from '@tanstack/react-start/server-entry';
import { paraglideMiddleware } from './paraglide/server';

export default {
  fetch(request: Request) {
    return paraglideMiddleware(request, ({ request: localizedRequest }) =>
      handler.fetch(localizedRequest),
    );
  },
};
