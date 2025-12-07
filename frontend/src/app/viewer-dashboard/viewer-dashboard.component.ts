import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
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
export class ViewerDashboard implements OnInit, AfterViewInit {
  @ViewChild('statusPieChart') statusPieChart!: ElementRef<HTMLCanvasElement>;
  @ViewChild('statusBarChart') statusBarChart!: ElementRef<HTMLCanvasElement>;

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
  showFilterMenu: boolean = false;
  showGraphsModal: boolean = false;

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

  ngAfterViewInit(): void {
    // Charts will be drawn when modal opens
  }

  applyTheme() {
    const root = document.documentElement;
    if (this.darkMode) root.classList.add('dark'); else root.classList.remove('dark');
  }

  toggleTheme() {
    this.darkMode = !this.darkMode;
    localStorage.setItem('theme', this.darkMode ? 'dark' : 'light');
    this.applyTheme();
    // Redraw charts if modal is open to reflect theme change
    if (this.showGraphsModal) {
      setTimeout(() => {
        this.drawStatusPieChart();
        this.drawStatusBarChart();
      }, 100);
    }
  }

  loadInventory() {
    const raw = localStorage.getItem('inventory');
    this.inventory = raw ? JSON.parse(raw) : [];
    this.filteredInventory = this.inventory;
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

  toggleFilterMenu(event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    this.showFilterMenu = !this.showFilterMenu;
  }
  
  closeFilterMenu() {
    this.showFilterMenu = false;
  }
  
  filterByStatus(status: string, event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    this.statusFilter = status;
    this.showFilterMenu = false; // Close menu after selection
    if (this.statusFilter === '') {
      this.filteredInventory = this.inventory;
    } else {
      this.filteredInventory = this.inventory.filter(item => item.status === this.statusFilter);
    }
  }
  
  getFilterLabel(): string {
    if (this.statusFilter === '') return 'All';
    return this.statusFilter;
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

  openGraphsModal() {
    this.showGraphsModal = true;
    setTimeout(() => {
      this.drawStatusPieChart();
      this.drawStatusBarChart();
    }, 100);
  }

  closeGraphsModal() {
    this.showGraphsModal = false;
  }

  getStatusCounts() {
    const counts: { [key: string]: number } = { Active: 0, Inactive: 0, Maintenance: 0 };
    this.inventory.forEach(item => {
      if (item.status && counts.hasOwnProperty(item.status)) {
        counts[item.status]++;
      }
    });
    return counts;
  }

  drawStatusPieChart() {
    const canvas = this.statusPieChart?.nativeElement;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const counts = this.getStatusCounts();
    const total = this.inventory.length;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 20;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const colors = ['#22c55e', '#6b7280', '#d97706'];
    const statuses = ['Active', 'Inactive', 'Maintenance'];
    let currentAngle = -Math.PI / 2;

    statuses.forEach((status, index) => {
      const count = counts[status] || 0;
      if (count === 0) return;

      const sliceAngle = (count / total) * 2 * Math.PI;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
      ctx.closePath();
      ctx.fillStyle = colors[index];
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label
      const labelAngle = currentAngle + sliceAngle / 2;
      const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
      const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
      
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(count.toString(), labelX, labelY);

      currentAngle += sliceAngle;
    });

    // Legend
    const legendY = canvas.height - 60;
    statuses.forEach((status, index) => {
      const count = counts[status] || 0;
      if (count === 0) return;

      const x = 20;
      const y = legendY + index * 25;

      ctx.fillStyle = colors[index];
      ctx.fillRect(x, y - 10, 15, 15);
      ctx.fillStyle = this.darkMode ? '#fff' : '#000';
      ctx.font = '12px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(`${status}: ${count} (${((count / total) * 100).toFixed(1)}%)`, x + 20, y);
    });
  }

  drawStatusBarChart() {
    const canvas = this.statusBarChart?.nativeElement;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const counts = this.getStatusCounts();
    const statuses = ['Active', 'Inactive', 'Maintenance'];
    const colors = ['#22c55e', '#6b7280', '#d97706'];
    const maxCount = Math.max(...Object.values(counts), 1);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const barWidth = 80;
    const spacing = 40;
    const chartHeight = 180;
    const chartY = 30;
    const startX = 50;

    // Draw bars
    statuses.forEach((status, index) => {
      const count = counts[status] || 0;
      const barHeight = (count / maxCount) * chartHeight;
      const x = startX + index * (barWidth + spacing);
      const y = chartY + chartHeight - barHeight;

      ctx.fillStyle = colors[index];
      ctx.fillRect(x, y, barWidth, barHeight);

      // Value label
      ctx.fillStyle = this.darkMode ? '#fff' : '#000';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(count.toString(), x + barWidth / 2, y - 5);

      // Status label
      ctx.fillStyle = this.darkMode ? '#fff' : '#000';
      ctx.font = '12px Arial';
      ctx.fillText(status, x + barWidth / 2, chartY + chartHeight + 20);
    });

    // Y-axis
    ctx.strokeStyle = this.darkMode ? '#666' : '#ccc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(startX - 10, chartY);
    ctx.lineTo(startX - 10, chartY + chartHeight);
    ctx.stroke();

    // Title
    ctx.fillStyle = this.darkMode ? '#fff' : '#000';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('Count', 10, chartY + chartHeight / 2);
  }

  logout(){
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }
}
