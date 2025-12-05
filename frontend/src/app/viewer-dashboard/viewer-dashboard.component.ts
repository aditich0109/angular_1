import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-viewer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './viewer-dashboard.html',
  styleUrls: ['./viewer-dashboard.css'],
})
export class ViewerDashboard implements OnInit {
  userRole: string = 'Viewer';
  username: string = '';
  inventory: any[] = [];
  filteredInventory: any[] = [];
  transactions: any[] = [];
  statusFilter: string = '';
  selectedInventoryId: string = '';
  selectedInventoryDetails: any = null;
  showDetails: boolean = false;
  darkMode: boolean = false;

  constructor(private router: Router) {
    this.userRole = sessionStorage.getItem('userRole') || 'Viewer';
    this.username = sessionStorage.getItem('username') || 'viewer';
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
    this.filteredInventory = this.inventory;
  }

  loadTransactions() {
    const raw = localStorage.getItem('transactions');
    this.transactions = raw ? JSON.parse(raw) : [];
  }

  getInventoryById(id: string) {
    this.selectedInventoryDetails = this.inventory.find(item => item.id === id) || null;
    return this.selectedInventoryDetails;
  }

  getTransactionsByServerId(serverId: string) {
    return this.transactions.filter(txn => txn.serverId === serverId);
  }

  filterByStatus() {
    if (this.statusFilter === '') {
      this.filteredInventory = this.inventory;
    } else {
      this.filteredInventory = this.inventory.filter(item => item.status === this.statusFilter);
    }
  }

  viewInventoryDetails(inventoryId: string) {
    this.selectedInventoryId = inventoryId;
    this.getInventoryById(inventoryId);
    this.showDetails = true;
  }

  closeDetails() {
    this.showDetails = false;
    this.selectedInventoryDetails = null;
    this.selectedInventoryId = '';
  }

  logout(){
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }
}
