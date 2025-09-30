import { Component, inject, OnInit, signal } from '@angular/core';
import { PageHeaderComponent } from '../../../components/serial/shared/page-header/page-header.component';
import { CommonModule } from '@angular/common';
import { SerialCategoryComponent } from '../../../components/serial/serial-category/serial-category.component';
import { DepartmentService } from '../../../services/department.service';
import { AppStore } from '../../../store/app.store';

@Component({
  selector: 'app-departments',
  standalone: true,
  templateUrl: './departments.component.html',
  styleUrl: './departments.component.css',
  imports: [CommonModule, PageHeaderComponent, SerialCategoryComponent]
})
export class DepartmentsComponent {
  store = inject(AppStore);
}