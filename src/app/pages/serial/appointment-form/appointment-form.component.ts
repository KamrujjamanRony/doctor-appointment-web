import { Component, inject, OnInit, output, signal, computed, effect } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { format, isBefore } from 'date-fns';
import { CommonModule } from '@angular/common';
import { ConfirmModalComponent } from '../../../components/serial/shared/modal/confirm-modal/confirm-modal.component';
import { AuthService } from '../../../services/auth.service';
import { environment } from '../../../../environments/environments';
import { ToastService } from '../../../services/toast.service';
import { AppStore } from '../../../store/app.store';

@Component({
  selector: 'app-appointment-form',
  standalone: true,
  templateUrl: './appointment-form.component.html',
  styleUrl: './appointment-form.component.css',
  imports: [CommonModule, ReactiveFormsModule, ConfirmModalComponent, FormsModule]
})
export class AppointmentFormComponent implements OnInit {
  fb = inject(FormBuilder);
  toastService = inject(ToastService);
  authService = inject(AuthService);
  store = inject(AppStore);

  format = format;
  isSubmitted = signal<boolean>(false);
  selectedDoctor = signal<any>(null);
  user = signal<any>(null);
  blockSerials = signal<any[]>([]);
  msg = signal<any>(null);
  confirm = signal<any>(false);
  confirmModal = signal<boolean>(false);

  // Track selected department and doctor separately
  selectedDepartmentId = signal<string>('');
  selectedDoctorId = signal<string>('');

  readonly closeAppointment = output<void>();

  // Debug effect to see what's happening
  private debugEffect = effect(() => {
    console.log('=== APPOINTMENT FORM DEBUG ===');
    console.log('Selected department ID:', this.selectedDepartmentId());
    console.log('Selected doctor ID:', this.selectedDoctorId());
    console.log('All departments:', this.store.departments());
    console.log('All doctors:', this.store.doctors());
    console.log('Filtered doctors:', this.filteredDoctors());
    console.log('=== END DEBUG ===');
  });

  // Computed signals for departments and doctors
  departmentList = computed(() => this.store.departments());

  // Filtered doctors based on selected department
  filteredDoctors = computed(() => {
    const departmentId = this.selectedDepartmentId();
    console.log('Filtering doctors for department:', departmentId);

    if (departmentId) {
      const filtered = this.store.doctors().filter(doctor =>
        doctor.departmentId == departmentId
      );
      console.log('Filtered doctors result:', filtered);
      return filtered;
    }

    // If no department selected, return all doctors
    console.log('No department selected, returning all doctors');
    return this.store.doctors();
  });

  // Generate dates for the next 15 days
  dates: Date[] = Array.from({ length: 15 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return date;
  });

  ngOnInit(): void {
    this.user.set(this.authService.getUser());
    this.updateFormGroup();
  }

  onDepartmentChange(event: any): void {
    const departmentId = event.target.value;
    console.log('Department changed to:', departmentId);

    this.selectedDepartmentId.set(departmentId);

    if (departmentId) {
      // Reset doctor selection when department changes
      this.selectedDoctorId.set('');
      this.selectedDoctor.set(null);
      this.blockSerials.set([]);

      this.appointmentForm.patchValue({
        drCode: '',
        fee: 0
      });
    }
  }

  onDoctorChange(event: any): void {
    const doctorId = event.target.value;
    console.log('Doctor changed to:', doctorId);

    this.selectedDoctorId.set(doctorId);

    if (doctorId) {
      // Find the selected doctor
      const doctor = this.store.doctors().find(d => d.id == doctorId);
      this.selectedDoctor.set(doctor);

      if (doctor) {
        this.blockSerials.set(doctor.serialBlock?.split(',') || []);
        console.log('Block serials:', this.blockSerials());

        // Update department and fee in the form
        this.selectedDepartmentId.set(doctor.departmentId);

        this.appointmentForm.patchValue({
          departmentId: doctor.departmentId,
          fee: doctor.fee,
          drCode: doctorId
        });
      }
    } else {
      this.selectedDoctor.set(null);
      this.blockSerials.set([]);
    }
  }

  checkRoles(roleId: any): boolean {
    return this.user()?.roleIds?.includes(roleId);
  }

  updateFormGroup(): void {
    this.appointmentForm.patchValue({
      confirmed: this.confirm()
    });
  }

  closeModal(): void {
    this.confirmModal.set(false);
    this.msg.set(null);
  }

  appointmentForm = this.fb.group({
    companyID: [environment.hospitalCode],
    pName: ['', Validators.required],
    age: [''],
    sex: [''],
    mobile: ['', Validators.required],
    type: ["true"],
    date: ['', Validators.required],
    sL: [""],
    departmentId: [""],
    drCode: ['', Validators.required],
    fee: [0],
    remarks: [''],
    paymentStatus: [false],
    confirmed: [this.confirm()],
  });

  // Add effect to watch loading and error states
  private submissionEffect = effect(() => {
    const loading = this.store.loading();
    const error = this.store.error();

    if (!loading && this.isSubmitted()) {
      // Request completed
      if (error) {
        // Error case
        this.msg.set(error);
        this.confirmModal.set(true);
        // Clear error after display
        setTimeout(() => this.store.clearError(), 3000);
      } else {
        // Success case
        this.msg.set("Appointment successfully created!");
        this.confirmModal.set(true);
        this.formReset();
      }
      this.isSubmitted.set(false);
    }
  });


  onSubmit(): void {
    this.isSubmitted.set(true);
    console.log('Form submitted, valid:', this.appointmentForm.valid);

    const formValue = this.appointmentForm.value;

    if (this.appointmentForm.valid) {
      const formData = new FormData();

      // Append all form data
      formData.append('CompanyID', environment.hospitalCode.toString());
      formData.append('Date', formValue.date || '');
      formData.append('DepartmentId', formValue.departmentId || '');
      formData.append('SL', formValue.sL || '');
      formData.append('Type', formValue.type || '');
      formData.append('DrCode', formValue.drCode || '');
      formData.append('PName', formValue.pName || '');
      formData.append('Age', formValue.age || '');
      formData.append('Sex', formValue.sex || '');
      formData.append('Mobile', formValue.mobile || '');
      formData.append('Fee', (formValue.fee ?? 0).toString());
      formData.append('Username', this.user()?.username || '');
      formData.append('Remarks', formValue.remarks || '');
      formData.append('PaymentStatus', formValue.paymentStatus?.toString() || 'false');
      formData.append('Confirmed', formValue.confirmed?.toString() || 'false');

      // Clear any previous errors
      this.store.clearError();
      this.store.setLoading(true);

      // Use store to add appointment - automatically updates global state
      this.store.addAppointment(formData);
      // Check for errors after a short delay
      setTimeout(() => {
        if (!this.store.error()) {
          this.store.setLoading(false);
          // Success - no error occurred
          this.msg.set("Appointment successfully created!");
          this.confirmModal.set(true);
          this.formReset();
        } else {
          // Error occurred - error message is already in store
          this.store.setLoading(false);
          this.msg.set(this.store.error());
          this.confirmModal.set(true);
          // Clear the error
          setTimeout(() => {
            this.store.clearError();
          }, 3000);
        }
      }, 2000);

    } else {
      this.msg.set("Please fill all required fields!");
      console.log('Form validation errors:', this.appointmentForm.errors);
    }

    this.isSubmitted.set(false);
  }

  isPastDate(date: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return isBefore(date, today);
  }

  formReset(): void {
    this.appointmentForm.reset({
      companyID: environment.hospitalCode,
      pName: '',
      age: '',
      sex: '',
      mobile: '',
      type: "true",
      date: '',
      sL: "",
      departmentId: "",
      drCode: '',
      fee: 0,
      remarks: '',
      paymentStatus: false,
      confirmed: this.confirm()
    });

    this.selectedDepartmentId.set('');
    this.selectedDoctorId.set('');
    this.selectedDoctor.set(null);
    this.blockSerials.set([]);
  }

  closeAppointmentModal(): void {
    this.closeAppointment.emit();
  }
}