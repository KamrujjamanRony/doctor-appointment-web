import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../../services/auth.service';
import { CommonModule, NgClass } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  imports: [RouterLink, NgClass, CommonModule]
})
export class SidebarComponent {
  authService = inject(AuthService);
  user = signal<any>(null);

  // sidebar state
  isOpen = signal(false);
  isMobile = false;

  constructor() { }

  ngOnInit(): void {
    this.user.set(this.authService.getUser());
    this.checkScreen();
    window.addEventListener('resize', () => this.checkScreen());
  }

  checkScreen() {
    this.isMobile = window.innerWidth < 768; // md breakpoint
    if (!this.isMobile) {
      this.isOpen.set(true); // desktop default open (hover/expand still works)
    } else {
      this.isOpen.set(false); // mobile default closed
    }
  }

  toggleSidebar() {
    this.isOpen.update(v => !v);
  }

  checkRoles(roleId: any) {
    return this.user()?.roleIds?.includes(roleId);
  }

}
