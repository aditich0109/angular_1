import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {
  username: string = '';
  password: string = '';
  errorMessage: string = '';
  darkMode: boolean = false;
  passwordVisible: boolean = false;

  // Hardcoded credentials for demo
  users = [
    { username: 'admin', password: 'admin123', role: 'Admin' },
    { username: 'user', password: 'user123', role: 'User' },
    { username: 'viewer', password: 'viewer123', role: 'Viewer' }
  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
    // Load theme preference from localStorage
    const theme = localStorage.getItem('theme');
    this.darkMode = theme === 'dark';
    this.applyTheme();
  }

  onLogin(form: any) {
    // Check if form is valid before proceeding
    if (form.invalid) {
      // Mark all fields as touched to show validation errors
      Object.keys(form.controls).forEach(key => {
        form.controls[key].markAsTouched();
      });
      return;
    }

    // Trim whitespace from inputs
    const trimmedUsername = this.username.trim();
    const trimmedPassword = this.password.trim();

    // Additional validation
    if (!trimmedUsername || trimmedUsername.length < 3) {
      this.errorMessage = 'Please enter a valid username';
      return;
    }

    if (!trimmedPassword || trimmedPassword.length < 6) {
      this.errorMessage = 'Please enter a valid password';
      return;
    }

    const user = this.users.find(u => u.username === trimmedUsername && u.password === trimmedPassword);
    if (user) {
      this.errorMessage = '';
      // Store user role in sessionStorage
      sessionStorage.setItem('userRole', user.role);
      sessionStorage.setItem('username', user.username);
      // Navigate based on role
      if (user.role === 'Admin') {
        this.router.navigate(['/admin-dashboard']);
      } else if (user.role === 'User') {
        this.router.navigate(['/user-dashboard']);
      } else if (user.role === 'Viewer') {
        this.router.navigate(['/viewer-dashboard']);
      }
    } else {
      this.errorMessage = 'Invalid username or password';
    }
  }

  togglePasswordVisibility() {
    this.passwordVisible = !this.passwordVisible;
  }

  passwordHasText(): boolean {
    return !!this.password && this.password.length > 0;
  }

  toggleTheme() {
    this.darkMode = !this.darkMode;
    localStorage.setItem('theme', this.darkMode ? 'dark' : 'light');
    this.applyTheme();
  }

  applyTheme() {
    const root = document.documentElement;
    if (this.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }

}
