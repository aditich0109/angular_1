import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css']
})
export class AdminComponent {
  userRole: string = 'Admin';
  username: string = '';
  inventory: any[] = [];

  constructor(private router: Router) {
    this.userRole = sessionStorage.getItem('userRole') || 'Admin';
    this.username = sessionStorage.getItem('username') || 'admin';
    this.loadInventory();
  }

  darkMode: boolean = false;

  ngOnInit(): void {
    const theme = localStorage.getItem('theme');
    this.darkMode = theme === 'dark';
    this.applyTheme();
  }

  toggleTheme() {
    this.darkMode = !this.darkMode;
    localStorage.setItem('theme', this.darkMode ? 'dark' : 'light');
    this.applyTheme();
  }

  applyTheme() {
    const root = document.documentElement;
    if (this.darkMode) root.classList.add('dark'); else root.classList.remove('dark');
  }

  loadInventory(){
    const raw = localStorage.getItem('inventory');
    this.inventory = raw ? JSON.parse(raw) : [];
  }
  
  // Format date from yyyy-mm-dd to dd-mm-yyyy for display
  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return dateStr;
  }

  navigateToAdd(){ this.router.navigate(['/admin/inventory/new']); }
  navigateToEdit(id:string){ this.router.navigate([`/admin/inventory/${id}/edit`]); }
  navigateToDelete(id:string){ this.router.navigate([`/admin/inventory/${id}/delete`]); }

  logout(){ sessionStorage.clear(); this.router.navigate(['/login']); }
}

