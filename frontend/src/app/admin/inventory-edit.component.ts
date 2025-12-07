import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-inventory-edit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
  <div class="page-wrap">
    <header class="app-topbar">
      <div class="brand"><div class="logo">A</div><div><strong>MyApp - Edit Server</strong></div></div>
      <div class="actions"><button class="logout-btn" (click)="cancel()">Back</button></div>
    </header>

    <div class="card">
      <h2>Edit Server</h2>
      <form *ngIf="item" #editForm="ngForm" (ngSubmit)="save(editForm)">
        <label>Server ID</label>
        <input [(ngModel)]="item.serverId" name="serverId" required />
        <label>Server Name</label>
        <input [(ngModel)]="item.serverName" name="serverName" required />
        <label>OS Version</label>
        <input [(ngModel)]="item.osVersion" name="osVersion" required />
        <label>Status</label>
        <select [(ngModel)]="item.status" name="status" required>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Maintenance">Maintenance</option>
        </select>
        <label>Creation Date (dd-mm-yyyy)</label>
        <input 
          type="text" 
          [(ngModel)]="item.creationDate" 
          name="creationDate" 
          #creationDateInput="ngModel"
          required 
          placeholder="dd-mm-yyyy"
          pattern="^(0[1-9]|[12][0-9]|3[01])-(0[1-9]|1[0-2])-\d{4}$"
          (blur)="validateDate()"
          (input)="onDateInput()"
          [class.invalid]="dateError && (creationDateInput.dirty || creationDateInput.touched)"
          maxlength="10"
        />
        <div *ngIf="dateError && (creationDateInput.dirty || creationDateInput.touched)" class="validation-error">
          <span>{{ dateError }}</span>
        </div>
        <button class="btn" type="submit" [disabled]="dateError">Save</button>
      </form>
      <div *ngIf="!item">Server not found</div>
    </div>
  </div>
  `,
  styles: [`.card{background:var(--card-bg); padding:1rem; border-radius:10px; box-shadow:0 6px 18px rgba(0,0,0,0.06)} .card h2{margin-top:0} .card input,.card select{width:100%;padding:8px;margin:8px 0;border-radius:6px;border:1px solid rgba(0,0,0,0.06);background:var(--card-bg);color:var(--text-dark)} .card input::placeholder,.card select::placeholder{color:var(--text-muted)} .card input.invalid{border-color:#d23b3b} .validation-error{color:#d23b3b;font-size:0.8rem;margin-top:4px;display:block} .dark .validation-error{color:#ff7b7b}`]
})
export class InventoryEditComponent {
  item: any = null;
  id: string | null = null;
  dateError: string = '';
  
  constructor(private router: Router, private route: ActivatedRoute){
    this.id = this.route.snapshot.paramMap.get('id');
    const raw = localStorage.getItem('inventory');
    const arr = raw ? JSON.parse(raw) : [];
    if(this.id){
      const foundItem = arr.find((i:any)=> i.id === this.id) || null;
      if (foundItem) {
        // Convert date from yyyy-mm-dd to dd-mm-yyyy for display
        this.item = { ...foundItem };
        this.item.creationDate = this.formatDateForDisplay(foundItem.creationDate);
      }
    }
  }
  
  // Format date from dd-mm-yyyy to yyyy-mm-dd for storage
  formatDateForStorage(dateStr: string): string {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return dateStr;
  }
  
  // Format date from yyyy-mm-dd to dd-mm-yyyy for display
  formatDateForDisplay(dateStr: string): string {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return dateStr;
  }
  
  // Auto-format input as user types
  onDateInput() {
    let value = this.item.creationDate.replace(/\D/g, '');
    if (value.length >= 2) {
      value = value.substring(0, 2) + '-' + value.substring(2);
    }
    if (value.length >= 5) {
      value = value.substring(0, 5) + '-' + value.substring(5, 9);
    }
    this.item.creationDate = value;
    this.dateError = ''; // Clear error on input
  }
  
  validateDate() {
    this.dateError = '';
    if (!this.item || !this.item.creationDate) {
      return;
    }
    
    // Check format
    const datePattern = /^(0[1-9]|[12][0-9]|3[01])-(0[1-9]|1[0-2])-\d{4}$/;
    if (!datePattern.test(this.item.creationDate)) {
      this.dateError = 'Please enter date in dd-mm-yyyy format';
      return;
    }
    
    // Parse dd-mm-yyyy
    const parts = this.item.creationDate.split('-');
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);
    
    // Validate day ranges per month
    const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (month === 2 && day > 28) {
      this.dateError = 'February only has 28 days';
      return;
    }
    if (day > daysInMonth[month - 1]) {
      this.dateError = 'Invalid date for the selected month';
      return;
    }
    
    // Check if date is valid
    const selectedDate = new Date(year, month - 1, day);
    if (selectedDate.getDate() !== day || selectedDate.getMonth() !== month - 1 || selectedDate.getFullYear() !== year) {
      this.dateError = 'Invalid date';
      return;
    }
    
    // Check if date is in the future
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);
    
    if (selectedDate > today) {
      this.dateError = 'Creation date cannot be in the future';
      return;
    }
  }
  
  save(form: any){
    // Validate date first
    this.validateDate();
    
    // Check if there are any date validation errors
    if (this.dateError) {
      // Mark field as touched to show validation
      if (form && form.controls && form.controls['creationDate']) {
        form.controls['creationDate'].markAsTouched();
      }
      return;
    }
    
    // Check if required fields are filled (excluding date pattern validation)
    if (!this.item || !this.item.serverId || !this.item.serverName || !this.item.osVersion || !this.item.status || !this.item.creationDate) {
      // Mark all fields as touched to show validation errors
      if (form && form.controls) {
        Object.keys(form.controls).forEach(key => {
          if (form.controls[key]) {
            form.controls[key].markAsTouched();
          }
        });
      }
      return;
    }
    
    // Convert date to yyyy-mm-dd for storage
    const itemToSave = { ...this.item };
    itemToSave.creationDate = this.formatDateForStorage(this.item.creationDate);
    
    const raw = localStorage.getItem('inventory');
    const arr = raw ? JSON.parse(raw) : [];
    const idx = arr.findIndex((i:any)=> i.id === this.id);
    if(idx>=0){ 
      arr[idx] = itemToSave; 
      localStorage.setItem('inventory', JSON.stringify(arr)); 
    }
    this.router.navigate(['/admin-dashboard']);
  }
  
  cancel(){ this.router.navigate(['/admin-dashboard']); }
}
