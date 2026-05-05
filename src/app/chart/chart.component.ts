import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BaseChartDirective } from 'ng2-charts';
import Swal from 'sweetalert2';
import {
  Chart,
  ArcElement,
  PieController,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  ChartData,
  ChartOptions
} from 'chart.js';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { AdminNavbarComponent } from '../components/admin-navbar/admin-navbar.component';
import { RevenueService } from '../revenue.service';
import { ProductService } from '../products/product.service';

// Register Chart.js elements
Chart.register(
  ArcElement,
  PieController,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend
);

@Component({
  selector: 'app-chart',
  standalone: true,
  imports: [CommonModule, FormsModule, BaseChartDirective, AdminNavbarComponent],
  templateUrl: './chart.component.html',
  styleUrls: ['./chart.component.css']
})
export class ChartComponent implements OnInit {

  // ViewChild directives to access chart instances
  // static: false is necessary because the charts are rendered after async data fetch
  @ViewChild('orderChart') orderChart!: BaseChartDirective;
  @ViewChild('revenueChart') revenueChart!: BaseChartDirective;
  @ViewChild('entityChart') entityChart!: BaseChartDirective;
  @ViewChild('totalRevenueChart') totalRevenueChart!: BaseChartDirective;
  @ViewChild('categoryChart') categoryChartRef!: BaseChartDirective;


  startDate: string = '';
  endDate: string = '';

  // Total card counts
  totalCustomers: number = 0;
  totalOrders: number = 0;
  totalProducts: number = 0;
  totalPlaced: number = 0;
  totalPacked: number = 0;
  totalShipped: number = 0;
  totalDelivered: number = 0;
  totalCancelled: number = 0;
  totalRevenue: number = 0;

  products = [
  { name: 'Product 1', category: 'Electronics' },
  { name: 'Product 2', category: 'Home' },
  { name: 'Product 3', category: 'Fashion' },
  { name: 'Product 4', category: 'Shoes' },
  { name: 'Product 5', category: 'Sports' }
  ];


  // --- Chart Data and Options ---

   // category pie chart
  categoryChartData: ChartData<'pie'> = {
  labels: [],
  datasets: [{
    label: 'Categories',
    data: [0, 0, 0, 0, 0],
    backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF']
  }]
  };

categoryChartOptions: ChartOptions<'pie'> = {
  responsive: true,
  plugins: {
    legend: { position: 'bottom' },
    title: { display: true, text: 'Product Categories' }
  }
};


  // Order status pie chart
  pieChartData: ChartData<'pie'> = { 
    labels: ['PLACED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'], 
    datasets: [{ 
      label: 'Order Status', 
      data: [0, 0, 0, 0, 0], 
      backgroundColor: ['#4CAF50','#FF9800','#F44336','#2196F3', '#607D8B']
    }] 
  };
  pieChartOptions: ChartOptions<'pie'> = { 
    responsive: true, 
    plugins: { 
      legend: { position: 'bottom' }, 
      title: { display: true, text: 'Order Status Analytics' } 
    } 
  };

  // Total revenue pie chart
  pieChartTotalData: ChartData<'pie'> = { 
    labels: ['Revenue'], 
    datasets: [{ 
      label: 'Total Revenue', 
      data: [0], 
      backgroundColor: ['#42A5F5'] 
    }] 
  };
  pieChartTotalOptions: ChartOptions<'pie'> = { 
    responsive: true, 
    plugins: { 
      legend: { position: 'bottom' }, 
      title: { display: true, text: 'Total Revenue' } 
    } 
  };

  // Monthly revenue bar chart
  barChartData: ChartData<'bar'> = { 
    labels: [], 
    datasets: [{ 
      label: 'Revenue', 
      data: [], 
      backgroundColor: '#66BB6A' 
    }] 
  };
  barChartOptions: ChartOptions<'bar'> = { 
    responsive: true, 
    plugins: { 
      legend: { display: false }, 
      title: { display: true, text: 'Monthly Revenue' } 
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  // Entity counts pie chart
  entityChartOptions: ChartOptions<'pie'> = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Entity Counts' },
    },
  };

  entityChartData: ChartData<'pie'> = {
    labels: ['Customers', 'Products', 'Orders'],
    datasets: [
      {
        label: 'Entities',
        data: [0, 0, 0], 
        backgroundColor: ['#36A2EB', '#FF6384', '#FFCE56'],
      },
    ],
  };


  constructor(private http: HttpClient,private revenueService:RevenueService,private productService:ProductService) {}

  ngOnInit(): void {

    // this.loadAnalytics();
    // this.loadRevenue();
  }

  // ngAfterViewInit is not strictly needed if we check for chart existence
  ngAfterViewInit(): void {
    this.loadAnalytics();
    this.loadRevenue();
    this.generateCategoryData();
    this.loadAllProducts();
  }

  loadAllProducts() {
  this.productService.allProducts(0, 1000).subscribe({
    next: (data: any) => {
      this.products = data.content || data; // adjust based on your backend
      this.generateCategoryData();
    },
    error: err => console.error('Failed to load products', err)
  });
}


  applyDateFilter(): void {
    if (!this.startDate || !this.endDate) {
       Swal.fire({
      icon: 'warning',
      title: 'Missing Dates',
      text: 'Please select both dates'
    });
      return;
    }
    
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);

    if (start > end) {
       Swal.fire({
      icon: 'error',
      title: 'Invalid Date',
      text: 'Start date cannot be after End date'
    });
      return;
    }

    if (end < start) {
      Swal.fire({
      icon: 'error',
      title: 'Invalid Date',
      text: 'End date cannot be before Start date'
    });
      return;
    }
      this.loadAnalytics(this.startDate, this.endDate);
      this.loadRevenue();
  }

  clearFilters(): void {
    this.startDate = '';
    this.endDate = '';

    this.loadAnalytics();
    this.loadRevenue();
  }

  refreshCharts() {
  setTimeout(() => {
    [this.orderChart, this.revenueChart, this.entityChart, this.totalRevenueChart, this.categoryChartRef].forEach(chartRef => {
      if (chartRef?.chart) chartRef.chart.update();
    });
  }, 50);
}

  downloadAnalyticsPdf(): void {
  const token = localStorage.getItem('auth_token') || '';
  let headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
  let params = new HttpParams();
  if (this.startDate) params = params.set('startDate', this.startDate);
  if (this.endDate) params = params.set('endDate', this.endDate);

  this.http.get('http://localhost:8080/api/analytics/download-pdf', {
    headers,
    params,
    responseType: 'blob'
  }).subscribe({
    next: blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'analytics_report.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
    },
    error: err => {
      console.error('Failed to download PDF', err);
      Swal.fire({
    icon: 'error',
    title: 'Download Failed',
    text: 'Failed to download PDF.'
  });
    }
  });
}



  loadAnalytics(startDate?: string, endDate?: string) {
  const token = localStorage.getItem('auth_token') || '';
  let headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
  let params = new HttpParams();
  if (startDate) params = params.set('startDate', startDate);
  if (endDate) params = params.set('endDate', endDate);

  this.http.get<any>('http://localhost:8080/api/analytics', { headers, params }).subscribe({
    next: data => {

      // --- Card counts ---
      this.totalOrders = data.totalOrders;
      this.totalPlaced = data.statusCounts['PLACED'] || 0;
      this.totalPacked = data.statusCounts['PACKED'] || 0;
      this.totalShipped = data.statusCounts['SHIPPED'] || 0;
      this.totalDelivered = data.statusCounts['DELIVERED'] || 0;
      this.totalCancelled = data.statusCounts['CANCELLED'] || 0;
      this.totalCustomers = data.totalCustomers;
      this.totalProducts = data.totalProducts;
      this.totalRevenue = data.totalRevenue;

      // --- Pie Charts ---
      const statusLabels = ['PLACED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
      this.pieChartData = {
        labels: statusLabels,
        datasets: [{
          label: 'Order Status',
          data: statusLabels.map(label => data.statusCounts[label] || 0),
          backgroundColor: ['#4CAF50','#FF9800','#F44336','#2196F3', '#607D8B']
        }]
      };

      this.pieChartTotalData = {
        labels: ['Revenue'],
        datasets: [{
          label: 'Total Revenue',
          data: [data.totalRevenue],
          backgroundColor: ['#42A5F5']
        }]
      };

      this.entityChartData = {
        labels: ['Customers', 'Products', 'Orders'],
        datasets: [{
          label: 'Entities',
          data: [data.totalCustomers, data.totalProducts, data.totalOrders],
          backgroundColor: ['#36A2EB', '#FF6384', '#FFCE56']
        }]
      };

      // Refresh charts
      this.refreshCharts();

    },
    error: err => console.error(err)
  });
}


  getMonthName(monthValue: any): string {
  // Case 1: If backend sends "2025-10" or "2025-10-01"
  if (typeof monthValue === 'string' && monthValue.includes('-')) {
    const parts = monthValue.split('-');
    const year = +parts[0];
    const month = +parts[1] - 1; // month index 0-based
    const date = new Date(year, month);
    return date.toLocaleString('default', { month: 'short', year: 'numeric' });
  }

  // Case 2: If backend sends numeric month (1–12)
  if (!isNaN(monthValue)) {
    const date = new Date(2025, monthValue - 1);
    return date.toLocaleString('default', { month: 'short' });
  }

  // Case 3: If null/invalid
  return 'N/A';
}


loadRevenue() {
  this.revenueService.getMonthlyRevenue(6).subscribe({
    next: data => {
      console.log("Revenue data:", data);

      // Normalize data and convert month to readable format
      const validData = (data || []).map((d: any) => {
        let monthLabel = 'N/A';

        if (d && d.month) {
          const [year, month] = d.month.split('-');
          if (year && month) {
            monthLabel = new Date(+year, +month - 1).toLocaleString('default', {
              month: 'short',
              year: 'numeric'
            });
          }
        }

        return {
          month: monthLabel,
          totalRevenue: d?.totalRevenue || 0
        };
      });

      // Update bar chart
      this.barChartData = {
        labels: validData.map(d => d.month),
        datasets: [
          {
            label: 'Total Revenue',
            data: validData.map(d => d.totalRevenue),
            backgroundColor: '#36A2EB'
          }
        ]
      };

      // Refresh chart
      this.refreshCharts();
    },
    error: err => console.error("Revenue API error:", err)
  });
}

  generateCategoryData() {
  const categoryCount: { [key: string]: number } = {};

  this.products.forEach(product => {
    categoryCount[product.category] = (categoryCount[product.category] || 0) + 1;
  });

  this.categoryChartData.labels = Object.keys(categoryCount);
  this.categoryChartData.datasets[0].data = Object.values(categoryCount);

  // Refresh chart if ViewChild exists
  if (this.categoryChartRef?.chart) this.categoryChartRef.chart.update();
  }



}