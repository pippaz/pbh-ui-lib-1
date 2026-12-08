import { Route } from '@angular/router';
import { getAuthRoutes } from '@pbh/web-ui-lib';

export const appRoutes: Route[] = getAuthRoutes('api');
