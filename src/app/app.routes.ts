import { Routes } from '@angular/router';
import { MainLayout } from './pages/layouts/main-layout/main-layout';
import { authGuard } from './services/auth.guard';
import { DepartmentsComponent } from './pages/serial/departments/departments.component';
import { AppointmentFormComponent } from './pages/serial/appointment-form/appointment-form.component';
import { MyAppointmentsComponent } from './pages/serial/my-appointments/my-appointments.component';
import { DoctorListComponent } from './components/serial/doctors-list/doctors-list.component';
import { SerialDoctorComponent } from './pages/serial/doctor/doctor.component';
import { SerialMainComponent } from './pages/layouts/serial-main/serial-main.component';
import { SerialAdminComponent } from './pages/layouts/serial-admin/serial-admin.component';
import { AllDepartmentComponent } from './pages/serial/all-department/all-department.component';
import { SerialAllDoctorsComponent } from './pages/serial/all-doctors/all-doctors.component';
import { AllAppointmentComponent } from './pages/serial/all-appointment/all-appointment.component';
import { AllUsersComponent } from './pages/serial/all-users/all-users.component';
import { DeleteComponent } from './pages/serial/delete/delete.component';
import { Login } from './pages/login/login';

export const routes: Routes = [
    { path: '', redirectTo: '', pathMatch: 'full' },
    {
        path: '',
        component: MainLayout,
        children: [
            {
                path: '',
                canActivate: [authGuard],
                component: SerialMainComponent,
                // loadComponent: () => import('./pages/layouts/serial-main/serial-main.component').then(m => m.SerialMainComponent),
                children: [
                    {
                        path: '',
                        component: DepartmentsComponent,
                        // loadComponent: () => import('./pages/serial/departments/departments.component').then(m => m.DepartmentsComponent)
                    },
                    {
                        path: 'appointment-form',
                        component: AppointmentFormComponent,
                        // loadComponent: () => import('./pages/serial/appointment-form/appointment-form.component').then(m => m.AppointmentFormComponent)
                    },
                    {
                        path: 'my-appointments',
                        component: MyAppointmentsComponent,
                        // loadComponent: () => import('./pages/serial/my-appointments/my-appointments.component').then(m => m.MyAppointmentsComponent)
                    },
                    {
                        path: 'department/:department',
                        component: DoctorListComponent,
                        // loadComponent: () => import('./components/serial/doctors-list/doctors-list.component').then(m => m.DoctorListComponent)
                    },
                    {
                        path: 'doctor/:id',
                        component: SerialDoctorComponent,
                        // loadComponent: () => import('./pages/serial/doctor/doctor.component').then(m => m.SerialDoctorComponent)
                    },
                ],
            },
            {
                path: 'admin',
                component: SerialAdminComponent,
                canActivate: [authGuard],
                // loadComponent: () => import('./pages/layouts/serial-admin/serial-admin.component').then(m => m.SerialAdminComponent),
                children: [
                    {
                        path: '',
                        component: AllDepartmentComponent,
                        // loadComponent: () => import('./pages/serial/all-department/all-department.component').then(m => m.AllDepartmentComponent)
                    },
                    {
                        path: 'department-list',
                        component: AllDepartmentComponent,
                        // loadComponent: () => import('./pages/serial/all-department/all-department.component').then(m => m.AllDepartmentComponent)
                    },
                    {
                        path: 'doctors',
                        component: SerialAllDoctorsComponent,
                        // loadComponent: () => import('./pages/serial/all-doctors/all-doctors.component').then(m => m.SerialAllDoctorsComponent)
                    },
                    {
                        path: 'all-user',
                        component: AllUsersComponent,
                        // loadComponent: () => import('./pages/serial/all-users/all-users.component').then(m => m.AllUsersComponent)
                    },
                    {
                        path: 'delete-all',
                        component: DeleteComponent,
                        // loadComponent: () => import('./pages/serial/delete/delete.component').then(m => m.DeleteComponent)
                    },
                ],
            },
        ]
    },
    {
        path: 'login',
        component: Login,
        // loadComponent: () => import('./pages/login/login').then(m => m.Login)
    },
    {
        path: 'all-appointment',
        component: AllAppointmentComponent,
        // loadComponent: () => import('./pages/serial/all-appointment/all-appointment.component').then(m => m.AllAppointmentComponent)
    },
];
