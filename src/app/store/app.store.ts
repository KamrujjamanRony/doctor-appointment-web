// store/app.store.ts
import { signalStore, withState, withMethods, patchState, withComputed } from '@ngrx/signals';
import { inject } from '@angular/core';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap, tap, catchError, of } from 'rxjs';
import { DoctorsService } from '../services/doctors.service';
import { DepartmentService } from '../services/department.service';
import { UsersService } from '../services/users.service';
import { UserAuthService } from '../services/userAuth.service';
import { AppointmentsService } from '../services/appointments.service';

// Interfaces
export interface Doctor {
    id: any;
    companyID: number | null;
    drSerial: number | null;
    drName: string;
    degree: string;
    designation: string;
    specialty: string;
    departmentId: string;
    phone: string;
    fee: number | null;
    visitTime: string;
    room: string;
    description: string;
    additional: string;
    notice: string;
    imageUrl: string;
    serialBlock: string;
    satNewPatientLimit: number | null;
    satOldPatientLimit: number | null;
    sunNewPatientLimit: number | null;
    sunOldPatientLimit: number | null;
    monNewPatientLimit: number | null;
    monOldPatientLimit: number | null;
    tueNewPatientLimit: number | null;
    tueOldPatientLimit: number | null;
    wedNewPatientLimit: number | null;
    wedOldPatientLimit: number | null;
    thuNewPatientLimit: number | null;
    thuOldPatientLimit: number | null;
    friNewPatientLimit: number | null;
    friOldPatientLimit: number | null;
}

export interface Department {
    id: string;
    departmentName: string;
    description: string;
    imgUrl: string;
    companyID: null | number;
}

export interface Appointment {
    id: any;
    companyID: number | null;
    date: string;
    departmentId: string;
    sl: string | null;
    type: boolean;
    drCode: string;
    pName: string;
    mobile: string;
    age: string;
    sex: string;
    fee: null | number;
    username: string;
    paymentStatus: boolean;
    confirmed: boolean;
    remarks: string;
}

export interface User {
    userId: any;
    userName: string;
    roles: null;
    roleIds: string[];
}

export interface AppState {
    doctors: Doctor[];
    departments: Department[];
    appointments: Appointment[];
    users: User[];
    loading: boolean;
    error: string | null;
    initialized: boolean;
}

const initialState: AppState = {
    doctors: [],
    departments: [],
    appointments: [],
    users: [],
    loading: false,
    error: null,
    initialized: false
};

const today = new Date();
const from = today.toISOString().split('T')[0];

export const AppStore = signalStore(
    { providedIn: 'root' },

    withState(initialState),

    withComputed(({ doctors, departments, appointments, users }) => ({
        // Doctor Computed Signals
        doctorsSortedBySerial: () => [...doctors()].sort((a, b) =>
            (a.drSerial ?? 0) - (b.drSerial ?? 0)
        ),

        // Department Computed Signals
        departmentsWithDoctors: () => {
            const doctorDeptIds = doctors().map(d => d.departmentId);
            return departments().filter(dept => doctorDeptIds.includes(dept.id));
        },

        // Appointment Computed Signals
        upcomingAppointments: () =>
            appointments().filter(apt => new Date(apt.date) >= new Date())
                .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),

        // User Computed Signals
        adminUsers: () => users().filter(user => user.roleIds?.includes('admin')),
    })),

    withMethods((
        store,
        doctorsService = inject(DoctorsService),
        departmentService = inject(DepartmentService),
        appointmentsService = inject(AppointmentsService),
        userService = inject(UsersService),
        userAuthService = inject(UserAuthService)
    ) => ({


        // Initialize all data
        initializeApp: rxMethod<void>(
            pipe(
                tap(() => patchState(store, { loading: true, error: null })),
                switchMap(() =>
                    // Load all data in parallel
                    doctorsService.getDoctors().pipe(
                        switchMap(doctors =>
                            departmentService.getDepartments().pipe(
                                switchMap(departments =>
                                    appointmentsService.getAppointmentData(from, from).pipe(
                                        switchMap(appointments =>
                                            userService.getUsers().pipe(
                                                tap((users) => {
                                                    patchState(store, {
                                                        doctors,
                                                        departments,
                                                        appointments,
                                                        users,
                                                        loading: false,
                                                        initialized: true,
                                                        error: null
                                                    });
                                                }),
                                                catchError(error => {
                                                    patchState(store, {
                                                        loading: false,
                                                        error: 'Failed to initialize app data'
                                                    });
                                                    return of(null);
                                                })
                                            )
                                        )
                                    )
                                )
                            )
                        )
                    )
                )
            )
        ),

        // Set loading state
        setLoading: (isLoading: boolean) => {
            patchState(store, { loading: isLoading });
        },

        // Doctor Methods
        loadDoctors: rxMethod<void>(
            pipe(
                tap(() => patchState(store, { loading: true })),
                switchMap(() =>
                    doctorsService.getDoctors().pipe(
                        tap(doctors => patchState(store, { doctors, loading: false })),
                        catchError(error => {
                            patchState(store, { loading: false, error: 'Failed to load doctors' });
                            return of(null);
                        })
                    )
                )
            )
        ),

        addDoctor: rxMethod<FormData>(
            pipe(
                switchMap((doctorData) =>
                    doctorsService.addDoctor(doctorData).pipe(
                        tap(newDoctor => {
                            const currentDoctors = store.doctors();
                            patchState(store, {
                                doctors: [...currentDoctors, newDoctor],
                                error: null
                            });
                        }),
                        catchError(error => {
                            patchState(store, { error: 'Failed to add doctor' });
                            return of(null);
                        })
                    )
                )
            )
        ),

        updateDoctor: rxMethod<{ id: any; data: FormData }>(
            pipe(
                switchMap(({ id, data }) =>
                    doctorsService.updateDoctor(id, data).pipe(
                        tap(updatedDoctor => {
                            const currentDoctors = store.doctors();
                            const updatedDoctors = currentDoctors.map(doctor =>
                                doctor.id === id ? { ...doctor, ...updatedDoctor } : doctor
                            );
                            patchState(store, { doctors: updatedDoctors, error: null });
                        }),
                        catchError(error => {
                            patchState(store, { error: 'Failed to update doctor' });
                            return of(null);
                        })
                    )
                )
            )
        ),

        deleteDoctor: rxMethod<any>(
            pipe(
                switchMap((id) =>
                    doctorsService.deleteDoctor(id).pipe(
                        tap(() => {
                            const currentDoctors = store.doctors();
                            const filteredDoctors = currentDoctors.filter(doctor => doctor.id !== id);
                            patchState(store, { doctors: filteredDoctors, error: null });
                        }),
                        catchError(error => {
                            patchState(store, { error: 'Failed to delete doctor' });
                            return of(null);
                        })
                    )
                )
            )
        ),

        // Department Methods
        loadDepartments: rxMethod<void>(
            pipe(
                tap(() => patchState(store, { loading: true })),
                switchMap(() =>
                    departmentService.getDepartments().pipe(
                        tap(departments => patchState(store, { departments, loading: false })),
                        catchError(error => {
                            patchState(store, { loading: false, error: 'Failed to load departments' });
                            return of(null);
                        })
                    )
                )
            )
        ),

        addDepartment: rxMethod<any>(
            pipe(
                switchMap((departmentData) =>
                    departmentService.addDepartment(departmentData).pipe(
                        tap(newDepartment => {
                            const currentDepartments = store.departments();
                            patchState(store, {
                                departments: [...currentDepartments, newDepartment],
                                error: null
                            });
                        }),
                        catchError(error => {
                            patchState(store, { error: 'Failed to add department' });
                            return of(null);
                        })
                    )
                )
            )
        ),

        updateDepartment: rxMethod<{ id: any; data: any }>(
            pipe(
                switchMap(({ id, data }) =>
                    departmentService.updateDepartment(id, data).pipe(
                        tap(updatedDepartment => {
                            const currentDepartments = store.departments();
                            const updatedDepartments = currentDepartments.map(dept =>
                                dept.id === id ? { ...dept, ...updatedDepartment } : dept
                            );
                            patchState(store, { departments: updatedDepartments, error: null });
                        }),
                        catchError(error => {
                            patchState(store, { error: 'Failed to update department' });
                            return of(null);
                        })
                    )
                )
            )
        ),

        deleteDepartment: rxMethod<any>(
            pipe(
                switchMap((id) =>
                    departmentService.deleteDepartment(id).pipe(
                        tap(() => {
                            const currentDepartments = store.departments();
                            const filteredDepartments = currentDepartments.filter(dept => dept.id !== id);
                            patchState(store, { departments: filteredDepartments, error: null });
                        }),
                        catchError(error => {
                            patchState(store, { error: 'Failed to delete department' });
                            return of(null);
                        })
                    )
                )
            )
        ),

        // Appointment Methods
        loadAppointments: rxMethod<{ from: string; to: string }>(
            pipe(
                tap(() => patchState(store, { loading: true })),
                switchMap(({ from, to }) =>
                    appointmentsService.getAppointmentData(from, to).pipe(
                        tap(appointments => patchState(store, { appointments, loading: false })),
                        catchError(error => {
                            patchState(store, { loading: false, error: 'Failed to load appointments' });
                            return of(null);
                        })
                    )
                )
            )
        ),

        addAppointment: rxMethod<any>(
            pipe(
                switchMap((appointmentData) =>
                    appointmentsService.addAppointmentData(appointmentData).pipe(
                        tap((response: any) => {
                            // Check if the response indicates an error
                            if (response?.status === 'Error') {
                                throw new Error(response.message || 'Failed to add appointment');
                            }

                            // If successful, add to store
                            const currentAppointments = store.appointments();
                            patchState(store, {
                                appointments: [...currentAppointments, response],
                                error: null
                            });
                        }),
                        catchError(error => {
                            // Handle both HTTP errors and business logic errors
                            const errorMessage = error?.error?.message || error?.message || 'Failed to add appointment';
                            patchState(store, { error: errorMessage });
                            return of(null);
                        })
                    )
                )
            )
        ),

        updateAppointment: rxMethod<{ id: any; data: any }>(
            pipe(
                switchMap(({ id, data }) =>
                    appointmentsService.updateAppointmentData(id, data).pipe(
                        tap(updatedAppointment => {
                            // Check if the response indicates an error
                            if (updatedAppointment?.status === 'Error') {
                                throw new Error(updatedAppointment.message || 'Failed to update appointment');
                            }
                            const currentAppointments = store.appointments();
                            const updatedAppointments = currentAppointments.map(apt =>
                                apt.id === id ? { ...apt, ...updatedAppointment } : apt
                            );
                            patchState(store, { appointments: updatedAppointments, error: null });
                        }),
                        catchError(error => {
                            // Handle both HTTP errors and business logic errors
                            const errorMessage = error?.error?.message || error?.message || 'Failed to update appointment';
                            patchState(store, { error: errorMessage });
                            return of(null);
                        })
                    )
                )
            )
        ),

        deleteAppointment: rxMethod<any>(
            pipe(
                switchMap((id) =>
                    appointmentsService.deleteAppointmentData(id).pipe(
                        tap(() => {
                            const currentAppointments = store.appointments();
                            const filteredAppointments = currentAppointments.filter(apt => apt.id !== id);
                            patchState(store, { appointments: filteredAppointments, error: null });
                        }),
                        catchError(error => {
                            patchState(store, { error: 'Failed to delete appointment' });
                            return of(null);
                        })
                    )
                )
            )
        ),

        // User Methods
        loadUsers: rxMethod<void>(
            pipe(
                tap(() => patchState(store, { loading: true })),
                switchMap(() =>
                    userService.getUsers().pipe(
                        tap(users => patchState(store, { users, loading: false })),
                        catchError(error => {
                            patchState(store, { loading: false, error: 'Failed to load users' });
                            return of(null);
                        })
                    )
                )
            )
        ),

        // User Registration Method
        registerUser: rxMethod<any>(
            pipe(
                tap(() => patchState(store, { loading: true })),
                switchMap((formData) =>
                    userAuthService.registerUser(formData).pipe(
                        tap((newUser) => {
                            const currentUsers = store.users();
                            patchState(store, {
                                users: [...currentUsers, newUser],
                                loading: false,
                                error: null
                            });
                        }),
                        catchError(error => {
                            patchState(store, {
                                loading: false,
                                error: 'Failed to register user'
                            });
                            return of(null);
                        })
                    )
                )
            )
        ),

        // updateUser method
        updateUser: rxMethod<{ id: any; data: any }>(
            pipe(
                tap(() => patchState(store, { loading: true })),
                switchMap(({ id, data }) => {
                    return userService.updateUser(id, data).pipe(
                        tap(() => {
                            // Instead of relying on API response, update the store directly
                            const currentUsers = store.users();
                            const updatedUsers = currentUsers.map(user => {
                                if (user.userId == id) {
                                    // Update the roleIds with the new data
                                    return {
                                        ...user,
                                        roleIds: data // data should be the array of role IDs
                                    };
                                }
                                return user;
                            });
                            patchState(store, {
                                users: updatedUsers,
                                loading: false,
                                error: null
                            });
                        }),
                        catchError(error => {
                            patchState(store, {
                                loading: false,
                                error: 'Failed to update user'
                            });
                            return of(null);
                        })
                    );
                })
            )
        ),

        // Utility Methods
        clearError: () => {
            patchState(store, { error: null });
        },

        resetStore: () => {
            patchState(store, initialState);
        }
    }))
);