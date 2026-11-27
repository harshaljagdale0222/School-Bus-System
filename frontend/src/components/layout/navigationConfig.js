import {
  Home,
  Calculator,
  IndianRupee,
  FileSpreadsheet,
  Users,
  Route,
  Fuel,
  CreditCard,
  Receipt,
  MessageSquareWarning,
  FileBarChart2,
  GraduationCap,
  Bus,
  Settings
} from 'lucide-react';

export const NAVIGATION_GROUPS = [
  {
    group: 'Toolkit Sheets (PDF)',
    items: [
      {
        path: '/',
        label: 'Home & Route Book',
        title: 'Home — Route Book & Setup',
        subtitle: 'Pick route to cost, set vehicle types, fuel rates & GST',
        icon: Home,
      },
      {
        path: '/route-cost',
        label: '01 Route & Cost',
        title: '01 Route & Cost (Tools 1 to 8)',
        subtitle: 'Route km, diesel/CNG, staff pay, EMI/insurance, upkeep, papers, cost/seat',
        icon: Calculator,
      },
      {
        path: '/fees-profit',
        label: '02 Fees & Profit',
        title: '02 Fees & Profit (Tools 9 to 15)',
        subtitle: 'Distance slabs, fee chart, break-even, route profit, quotes & monthly profit',
        icon: IndianRupee,
      },
      {
        path: '/fee-chart',
        label: 'Fee Chart (Print)',
        title: 'Parent Fee Chart',
        subtitle: 'Printable A4 distance slab fee chart with 2nd child discount & extra charges',
        icon: FileSpreadsheet,
      },
    ],
  },
  {
    group: '6 Management Kits (PDF)',
    items: [
      {
        path: '/fees',
        label: 'Kit 1: Fees & Students',
        title: 'Kit 1: Student & Fee Collection Tracker',
        subtitle: 'One row per child; track monthly payments, dues & payment modes',
        icon: Users,
      },
      {
        path: '/trips',
        label: 'Kit 2: Route & Trips',
        title: 'Kit 2: Route & Trip Log',
        subtitle: 'Daily start/end odometer km, children on board and delays',
        icon: Route,
      },
      {
        path: '/fuel-maintenance',
        label: 'Kit 3: Fuel & Service',
        title: 'Kit 3: Diesel, CNG & Maintenance Log',
        subtitle: 'Every fuel fill with mileage and every service record',
        icon: Fuel,
      },
      {
        path: '/staff',
        label: 'Kit 4: Driver Attendance',
        title: 'Kit 4: Driver & Attendant Payment',
        subtitle: 'Daily P/A/H/L attendance, extra trips, overtime and salary ledger',
        icon: CreditCard,
      },
      {
        path: '/billing',
        label: 'Kit 5: Billing & Profit',
        title: 'Kit 5: Billing & Cash Book',
        subtitle: 'Money in & money out in one cash book: invoices, expenses & profit',
        icon: Receipt,
      },
      {
        path: '/complaints',
        label: 'Kit 6: Complaints',
        title: 'Kit 6: Parent Contact & Complaint Register',
        subtitle: 'Parent directory and complaint tracking with action & days open',
        icon: MessageSquareWarning,
      },
    ],
  },
  {
    group: 'Masters & Reports',
    items: [
      {
        path: '/students',
        label: 'Students Master',
        title: 'Student Directory',
        subtitle: 'Registered students, parents and routes',
        icon: GraduationCap,
      },
      {
        path: '/vehicles',
        label: 'Vehicles Master',
        title: 'Vehicles Fleet',
        subtitle: 'Bus & Van registry, mileage and EMI specs',
        icon: Bus,
      },
      {
        path: '/reports',
        label: 'Reports & Export',
        title: 'PDF & Excel Reports',
        subtitle: 'Monthly P&L, collections, trip and fuel reports',
        icon: FileBarChart2,
      },
      {
        path: '/settings',
        label: 'Settings',
        title: 'System Settings',
        subtitle: 'School profile, tax and defaults',
        icon: Settings,
      },
    ],
  },
];

export const ALL_NAV_ITEMS = NAVIGATION_GROUPS.flatMap((g) => g.items);
