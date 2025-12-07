import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-dashboard.html',
  styleUrls: ['./user-dashboard.css'],
})
export class UserDashboard implements OnInit {
  userRole: string = 'User';
  username: string = '';
  inventory: any[] = [];
  transactions: any[] = [];
  showTransactionForm: boolean = false;
  selectedServerId: string = '';
  darkMode: boolean = false;
  
  newTransaction = {
    id: '',
    serverId: '',
    patchdetails: '',
    patchingDate: new Date().toISOString().split('T')[0]
  };

  constructor(private router: Router) {
    this.userRole = sessionStorage.getItem('userRole') || 'User';
    this.username = sessionStorage.getItem('username') || 'user';
    this.loadInventory();
    this.loadTransactions();
  }

  ngOnInit(): void {
    const theme = localStorage.getItem('theme');
    this.darkMode = theme === 'dark';
    this.applyTheme();
  }

  applyTheme() {
    const root = document.documentElement;
    if (this.darkMode) root.classList.add('dark'); else root.classList.remove('dark');
  }

  toggleTheme() {
    this.darkMode = !this.darkMode;
    localStorage.setItem('theme', this.darkMode ? 'dark' : 'light');
    this.applyTheme();
  }

  loadInventory() {
    const raw = localStorage.getItem('inventory');
    this.inventory = raw ? JSON.parse(raw) : [];
  }

  loadTransactions() {
    const raw = localStorage.getItem('transactions');
    this.transactions = raw ? JSON.parse(raw) : [];
  }

  toggleTransactionForm() {
    this.showTransactionForm = !this.showTransactionForm;
    if (!this.showTransactionForm) {
      this.resetTransactionForm();
    }
  }

  resetTransactionForm() {
    this.selectedServerId = '';
    this.newTransaction = {
      id: '',
      serverId: '',
      patchdetails: '',
      patchingDate: new Date().toISOString().split('T')[0]
    };
  }

  createTransaction(form?: any) {
    // If form is provided, check validity
    if (form && form.invalid) {
      // Mark all fields as touched to show validation errors
      Object.keys(form.controls).forEach(key => {
        form.controls[key].markAsTouched();
      });
      return;
    }

    // Fallback validation (if form is not provided)
    if (!this.selectedServerId || !this.newTransaction.patchdetails || !this.newTransaction.patchingDate) {
      alert('Please fill all required fields');
      return;
    }

    const raw = localStorage.getItem('transactions');
    const transactions = raw ? JSON.parse(raw) : [];
    
    const transaction = {
      id: transactions.length + 1,
      serverId: this.selectedServerId,
      patchdetails: this.newTransaction.patchdetails,
      patchingDate: this.newTransaction.patchingDate
    };

    transactions.push(transaction);
    localStorage.setItem('transactions', JSON.stringify(transactions));
    
    this.loadTransactions();
    this.resetTransactionForm();
    this.showTransactionForm = false;
    alert('Transaction created successfully!');
  }

  logout(){
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }
}
