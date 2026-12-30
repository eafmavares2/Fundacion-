
import { Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { RegistroComponent } from './registro/registro';
import { DashboardComponent } from './dashboard/dashboard';
import { PersonasComponent } from './personas/personas';
import { ControlProcesosComponent } from './control-procesos/control-procesos';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'registro', component: RegistroComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'personas', component: PersonasComponent },
  { path: 'control-procesos/:personaId', component: ControlProcesosComponent }
];
