import { Component } from '@angular/core';
import { AuthService, User } from '../auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminNavbarComponent } from '../../components/admin-navbar/admin-navbar.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-userlist',
  imports: [CommonModule,FormsModule,RouterLink,AdminNavbarComponent],
  templateUrl: './userlist.component.html',
  styleUrl: './userlist.component.css'
})
export class UserlistComponent {
users: User[] = [];
currentPage: number = 0;
totalPages: number = 0;
pageSize: number = 10;

  constructor(private authService:AuthService) {}

  ngOnInit(): void {
    this.loadUsers();

    setTimeout(() => {
    this.authService.userAdded$?.subscribe(() => {
      console.log('New user added — refreshing user list...');
      this.loadUsers();
    });
  }, 0);
  }

  toggleBlock(user: User) {
  this.authService.toggleUserBlock(user.id).subscribe({
    next: (msg: string) => {
      const lowerMsg = msg.toLowerCase();

      if (lowerMsg.includes("unblocked")) {
        Swal.fire({
          icon: 'success',
          title: 'Unblocked',
          text: 'Customer is Unblocked'
        });
      } else if (lowerMsg.includes("blocked")) {
        Swal.fire({
          icon: 'warning',
          title: 'Blocked',
          text: 'Customer is Blocked'
        });
      } else {
         Swal.fire({
          icon: 'info',
          title: 'Updated',
          text: 'User status updated'
        });
      }

      this.loadUsers();
    },
      error: (err) => console.error(err)
  });
  }

  loadUsers(page: number = 0) {
  this.authService.getAllUsers(page, this.pageSize).subscribe({
    next: (res: any) => {

      this.users = res.content.filter((u: User) => u.role !== 'ADMIN');
      this.currentPage = res.currentPage;
      this.totalPages = res.totalPages;
    },
    error: (err) => console.error('Error fetching users', err)
  });
}
  nextPage() {
  if (this.currentPage + 1 < this.totalPages) {
    this.loadUsers(this.currentPage + 1);
  }
}

prevPage() {
  if (this.currentPage > 0) {
    this.loadUsers(this.currentPage - 1);
  }
}
}