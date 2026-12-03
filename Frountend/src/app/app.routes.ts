import { Routes } from '@angular/router';
import { Login } from './components/auth/login/login';
import { Register } from './components/auth/register/register';
import { Main } from './layoutComponents/main/main';
import { authGuard } from './guards/auth/auth-guard';
import { Profile } from './components/profile/profile';
import { Dashboard } from './components/dashboard/dashboard';
import { Home } from './components/home/home';
import { NotFound } from './components/not-found/not-found';
import { Projects } from './projectComponents/projects/projects';
import { ProjectEdit } from './projectComponents/project-edit/project-edit';
import { ProjectOverview } from './projectComponents/project-overview/project-overview';
import { TaskList } from './taskComponents/task-list/task-list';
import { TaskDetails } from './taskComponents/task-details/task-details';
import { PersonalTasks } from './taskComponents/personal-tasks/personal-tasks';

export const routes: Routes = [
    {
        path: '',
        component: Home
    },
    {
        path: 'auth/login',
        component: Login
    },
    {
        path: 'auth/register',
        component: Register
    },
    {
        path: 'main',
        component: Main,
        canActivate: [authGuard],
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full'
            },
            {
                path: 'dashboard',
                component: Dashboard
            },
            {
                path: 'profile',
                component: Profile
            },
            {
                path: 'projects',
                component: Projects
            },
            {
                path: 'projects/:id/edit',
                component: ProjectEdit
            },
            {
                path: 'projects/:id',
                component: ProjectOverview
            },
            {
                path: 'tasks',
                component: PersonalTasks
            },
            {
                path: 'tasks/:id',
                component: TaskDetails
            }
        ]
    },
    {
        path: '**',
        component: NotFound
    }
];
