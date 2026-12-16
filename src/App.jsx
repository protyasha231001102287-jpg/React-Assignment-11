import { useMemo, useState } from 'react'
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material'
import {
  ArrowDownwardRounded,
  ArrowUpwardRounded,
  AssessmentOutlined,
  AutorenewRounded,
  CalendarMonthOutlined,
  ChevronRightRounded,
  DashboardRounded,
  FileDownloadOutlined,
  FilterListRounded,
  Inventory2Outlined,
  MoreHorizRounded,
  NotificationsNoneRounded,
  PeopleAltOutlined,
  SearchRounded,
  ShoppingBagOutlined,
  ShowChartRounded,
  TuneRounded,
} from '@mui/icons-material'
import {
  Area,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from 'recharts'

const categories = ['Electronics', 'Home & Living', 'Accessories', 'Beauty']
const statuses = ['Completed', 'Processing', 'Pending', 'Cancelled']
const statusColors = {
  Completed: '#20a779',
  Processing: '#4f67e8',
  Pending: '#e99a32',
  Cancelled: '#e05b69',
}
const statusTones = {
  Completed: 'success',
  Processing: 'primary',
  Pending: 'warning',
  Cancelled: 'error',
}
const categoryProducts = {
  Electronics: ['Wireless headphones', 'Smart watch', 'Portable speaker', 'Desk lamp'],
  'Home & Living': ['Ceramic vase set', 'Linen throw', 'Pour-over kettle', 'Oak wall shelf'],
  Accessories: ['Everyday tote', 'Leather card holder', 'Canvas cap', 'Travel pouch'],
  Beauty: ['Daily skin set', 'Botanical serum', 'Cloud-soft cleanser', 'Lip tint trio'],
}
const customers = [
  'Olivia Bennett', 'Noah Williams', 'Amelia Chen', 'Liam Patel', 'Sofia Martinez',
  'Ethan Brooks', 'Mia Thompson', 'Lucas Rivera', 'Ava Johnson', 'Leo Kim',
  'Isabella Clark', 'James Wilson', 'Nora Davis', 'Henry Walker',
]
const dateRanges = [
  { value: '7d', label: 'Last 7 days', days: 7 },
  { value: '30d', label: 'Last 30 days', days: 30 },
  { value: '90d', label: 'Last 90 days', days: 90 },
  { value: 'all', label: 'All time', days: null },
]

const orders = Array.from({ length: 92 }, (_, index) => {
  const date = new Date()
  date.setDate(date.getDate() - index * 2)
  date.setHours(9 + (index % 9), (index * 13) % 60, 0, 0)
  const category = categories[(index * 3 + Math.floor(index / 4)) % categories.length]
  const quantity = (index % 4) + 1
  const amount = 48 + ((index * 83) % 620) + quantity * 17
  return {
    id: `ORD-${String(1084 - index).padStart(4, '0')}`,
    customer: customers[(index * 5 + Math.floor(index / 3)) % customers.length],
    product: categoryProducts[category][index % categoryProducts[category].length],
    category,
    quantity,
    amount,
    status: statuses[(index * 3 + Math.floor(index / 5)) % statuses.length],
    date,
  }
})

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)

const formatDate = (date) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date)

function StatusChip({ status }) {
  return (
    <Chip
      className={`status-chip status-${status.toLowerCase()}`}
      label={status}
      size="small"
      color={statusTones[status]}
      variant="outlined"
    />
  )
}

function MetricCard({ label, value, change, icon: Icon, color, comparison }) {
  const isPositive = change == null || change >= 0
  return (
    <Paper className="metric-card" elevation={0}>
      <Box className="metric-top">
        <Box className="metric-icon" sx={{ color, backgroundColor: `${color}14` }}>
          <Icon fontSize="small" />
        </Box>
        {change != null && (
          <Tooltip title="Compared with the previous matching period">
            <Box className={`metric-change ${isPositive ? 'positive' : 'negative'}`}>
              {isPositive ? <ArrowUpwardRounded /> : <ArrowDownwardRounded />}
              <span>{Math.abs(change).toFixed(1)}%</span>
            </Box>
          </Tooltip>
        )}
      </Box>
      <Typography className="metric-label">{label}</Typography>
      <Typography className="metric-value">{value}</Typography>
      <Typography className="metric-caption">{comparison}</Typography>
    </Paper>
  )
}

function ChartCard({ title, subtitle, action, children, className = '' }) {
  return (
    <Paper className={`panel chart-panel ${className}`} elevation={0}>
      <Box className="panel-heading">
        <Box>
          <Typography className="panel-title">{title}</Typography>
          <Typography className="panel-subtitle">{subtitle}</Typography>
        </Box>
        {action}
      </Box>
      {children}
    </Paper>
  )
}

function App() {
  const [dateRange, setDateRange] = useState('30d')
  const [category, setCategory] = useState('All categories')
  const [status, setStatus] = useState('All statuses')
  const [page, setPage] = useState(0)
  const [showAllOrders, setShowAllOrders] = useState(false)
  const selectedRange = dateRanges.find((range) => range.value === dateRange)

  const filteredOrders = useMemo(() => {
    const now = new Date()
    const startDate = selectedRange.days === null
      ? null
      : new Date(now.getTime() - selectedRange.days * 24 * 60 * 60 * 1000)
    return orders.filter((order) => (
      (!startDate || order.date >= startDate)
      && (category === 'All categories' || order.category === category)
      && (status === 'All statuses' || order.status === status)
    ))
  }, [category, selectedRange.days, status])

  const previousOrders = useMemo(() => {
    if (selectedRange.days === null) return []
    const now = new Date()
    const currentStart = new Date(now.getTime() - selectedRange.days * 24 * 60 * 60 * 1000)
    const previousStart = new Date(now.getTime() - selectedRange.days * 2 * 24 * 60 * 60 * 1000)
    return orders.filter((order) => (
      order.date >= previousStart
      && order.date < currentStart
      && (category === 'All categories' || order.category === category)
      && (status === 'All statuses' || order.status === status)
    ))
  }, [category, selectedRange.days, status])

  const metrics = useMemo(() => {
    const summarize = (items) => ({
      revenue: items.reduce((total, order) => total + order.amount, 0),
      sales: items.reduce((total, order) => total + order.quantity, 0),
      orders: items.length,
      customers: new Set(items.map((order) => order.customer)).size,
    })
    const current = summarize(filteredOrders)
    const previous = summarize(previousOrders)
    const changeFor = (key) => previous[key] === 0
      ? (current[key] > 0 ? 100 : 0)
      : ((current[key] - previous[key]) / previous[key]) * 100
    return {
      revenue: { value: formatCurrency(current.revenue), change: changeFor('revenue') },
      sales: { value: current.sales.toLocaleString(), change: changeFor('sales') },
      orders: { value: current.orders.toLocaleString(), change: changeFor('orders') },
      customers: { value: current.customers.toLocaleString(), change: changeFor('customers') },
    }
  }, [filteredOrders, previousOrders])

  const trendData = useMemo(() => {
    const now = new Date()
    const start = selectedRange.days === null
      ? new Date(Math.min(...orders.map((order) => order.date.getTime())))
      : new Date(now.getTime() - selectedRange.days * 24 * 60 * 60 * 1000)
    const interval = selectedRange.days === 7 ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000
    const count = Math.ceil((now.getTime() - start.getTime()) / interval)
    return Array.from({ length: count }, (_, index) => {
      const bucketStart = new Date(start.getTime() + index * interval)
      const bucketEnd = new Date(bucketStart.getTime() + interval)
      const bucketOrders = filteredOrders.filter((order) => (
        order.date >= bucketStart && order.date < bucketEnd
      ))
      return {
        label: selectedRange.days === 7
          ? bucketStart.toLocaleDateString('en-US', { weekday: 'short' })
          : bucketStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: bucketOrders.reduce((total, order) => total + order.amount, 0),
        sales: bucketOrders.reduce((total, order) => total + order.quantity, 0),
      }
    })
  }, [filteredOrders, selectedRange.days])

  const statusData = useMemo(() => statuses.map((name) => ({
    name,
    value: filteredOrders.filter((order) => order.status === name).length,
  })), [filteredOrders])

  const sortedOrders = [...filteredOrders]
    .sort((first, second) => second.date - first.date)
  const pageSize = 7
  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / pageSize))
  const recentOrders = showAllOrders
    ? sortedOrders
    : sortedOrders.slice(page * pageSize, (page + 1) * pageSize)
  const periodLabel = selectedRange.value === 'all' ? 'all time' : selectedRange.label.toLowerCase()
  const comparisonLabel = selectedRange.days === null ? 'All-time performance' : 'vs. previous period'
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).toUpperCase()

  const resetFilters = () => {
    setDateRange('30d')
    setCategory('All categories')
    setStatus('All statuses')
    setPage(0)
  }

  const exportOrders = () => {
    const rows = [
      ['Order', 'Customer', 'Product', 'Category', 'Quantity', 'Date', 'Amount', 'Status'],
      ...filteredOrders.map((order) => [
        order.id,
        order.customer,
        order.product,
        order.category,
        order.quantity,
        order.date.toISOString(),
        order.amount,
        order.status,
      ]),
    ]
    const csv = rows
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\r\n')
    const file = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const fileUrl = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = fileUrl
    link.download = `orderly-orders-${dateRange}.csv`
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000)
  }

  return (
    <Box className="app-shell">
      <Box component="aside" className="sidebar">
        <Box className="brand">
          <Box className="brand-mark"><ShoppingBagOutlined /></Box>
          <Typography className="brand-name">orderly<span>.</span></Typography>
        </Box>

        <Typography className="nav-caption">WORKSPACE</Typography>
        <Box className="nav-list" component="nav" aria-label="Main navigation">
          <Button className="nav-item active" startIcon={<DashboardRounded />} fullWidth>
            Overview
          </Button>
          <Button className="nav-item" startIcon={<Inventory2Outlined />} fullWidth href="#recent-orders">
            Orders
            <span className="nav-count">{orders.length}</span>
          </Button>
          <Button className="nav-item" startIcon={<ShoppingBagOutlined />} fullWidth>
            Products
          </Button>
          <Button className="nav-item" startIcon={<PeopleAltOutlined />} fullWidth>
            Customers
          </Button>
          <Button className="nav-item" startIcon={<AssessmentOutlined />} fullWidth>
            Reports
          </Button>
        </Box>

        <Box className="sidebar-bottom">
          <Paper className="help-card" elevation={0}>
            <Box className="help-icon"><ShowChartRounded /></Box>
            <Typography className="help-title">Need a hand?</Typography>
            <Typography className="help-copy">Explore your dashboard guide and get more from your data.</Typography>
            <Button className="help-link" endIcon={<ChevronRightRounded />}>View guide</Button>
          </Paper>
          <Divider className="sidebar-divider" />
          <Box className="profile">
            <Avatar className="profile-avatar">JD</Avatar>
            <Box className="profile-copy">
              <Typography className="profile-name">Jordan Davis</Typography>
              <Typography className="profile-role">Store owner</Typography>
            </Box>
            <IconButton aria-label="Profile options" size="small" className="profile-menu">
              <MoreHorizRounded />
            </IconButton>
          </Box>
        </Box>
      </Box>

      <Box component="main" className="main-content">
        <Box className="topbar">
          <Box className="breadcrumbs">
            <Typography component="span">Workspace</Typography>
            <ChevronRightRounded />
            <Typography component="span" className="breadcrumb-current">Overview</Typography>
          </Box>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Tooltip title="Search">
              <IconButton className="topbar-icon" aria-label="Search">
                <SearchRounded />
              </IconButton>
            </Tooltip>
            <Tooltip title="Notifications">
              <IconButton className="topbar-icon notification-button" aria-label="Notifications">
                <NotificationsNoneRounded />
                <span />
              </IconButton>
            </Tooltip>
            <Avatar className="topbar-avatar">JD</Avatar>
          </Stack>
        </Box>

        <Box className="page-content">
          <Box className="page-heading">
            <Box>
              <Typography className="eyebrow">{todayLabel}</Typography>
              <Typography component="h1" className="page-title">Good morning, Jordan <span>✦</span></Typography>
              <Typography className="page-subtitle">Here’s what’s happening with your store today.</Typography>
            </Box>
            <Button className="export-button" variant="outlined" startIcon={<FileDownloadOutlined />} onClick={exportOrders}>
              Export report
            </Button>
          </Box>

          <Paper className="filter-bar" elevation={0}>
            <Box className="filter-title">
              <Box className="filter-icon"><TuneRounded /></Box>
              <Box>
                <Typography className="filter-heading">Filters</Typography>
                <Typography className="filter-hint">Refine your dashboard</Typography>
              </Box>
            </Box>
            <Divider orientation="vertical" flexItem className="filter-divider" />
            <Box className="filter-control">
              <InputLabel id="date-range-label">Date range</InputLabel>
              <FormControl size="small" fullWidth>
                <Select
                  labelId="date-range-label"
                  value={dateRange}
                  onChange={(event) => {
                    setDateRange(event.target.value)
                    setPage(0)
                  }}
                  aria-label="Filter by date range"
                  startAdornment={<CalendarMonthOutlined className="select-icon" />}
                >
                  {dateRanges.map((range) => (
                    <MenuItem key={range.value} value={range.value}>{range.label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            <Box className="filter-control">
              <InputLabel id="category-label">Category</InputLabel>
              <FormControl size="small" fullWidth>
                <Select
                  labelId="category-label"
                  value={category}
                  onChange={(event) => {
                    setCategory(event.target.value)
                    setPage(0)
                  }}
                  aria-label="Filter by category"
                >
                  <MenuItem value="All categories">All categories</MenuItem>
                  {categories.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>
            <Box className="filter-control">
              <InputLabel id="status-label">Order status</InputLabel>
              <FormControl size="small" fullWidth>
                <Select
                  labelId="status-label"
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value)
                    setPage(0)
                  }}
                  aria-label="Filter by order status"
                >
                  <MenuItem value="All statuses">All statuses</MenuItem>
                  {statuses.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>
            <Button className="reset-button" startIcon={<AutorenewRounded />} onClick={resetFilters}>
              Reset
            </Button>
          </Paper>

          <Box className="section-heading">
            <Box>
              <Typography component="h2" className="section-title">Performance overview</Typography>
              <Typography className="section-caption">A snapshot of your store for {periodLabel}.</Typography>
            </Box>
            <Box className="live-indicator"><span /> Live data</Box>
          </Box>

          <Box className="metric-grid">
            <MetricCard label="Total revenue" value={metrics.revenue.value} change={selectedRange.days === null ? null : metrics.revenue.change} icon={ShowChartRounded} color="#4f67e8" comparison={comparisonLabel} />
            <MetricCard label="Units sold" value={metrics.sales.value} change={selectedRange.days === null ? null : metrics.sales.change} icon={ShoppingBagOutlined} color="#20a779" comparison={comparisonLabel} />
            <MetricCard label="Total orders" value={metrics.orders.value} change={selectedRange.days === null ? null : metrics.orders.change} icon={Inventory2Outlined} color="#e99a32" comparison={comparisonLabel} />
            <MetricCard label="Customers" value={metrics.customers.value} change={selectedRange.days === null ? null : metrics.customers.change} icon={PeopleAltOutlined} color="#a268d8" comparison={comparisonLabel} />
          </Box>

          <Box className="charts-grid">
            <ChartCard
              title="Revenue & sales"
              subtitle={`Performance over ${periodLabel}`}
              className="trend-panel"
              action={
                <Button className="chart-menu" endIcon={<FilterListRounded />} size="small">
                  {selectedRange.days === 7 ? 'Daily' : 'Weekly'}
                </Button>
              }
            >
              <Box className="chart-legend">
                <Box><span className="legend-dot revenue-dot" />Revenue</Box>
                <Box><span className="legend-dot sales-dot" />Units sold</Box>
              </Box>
              {filteredOrders.length === 0 ? (
                <Box className="empty-chart">No orders match these filters.</Box>
              ) : (
                <Box className="trend-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={trendData} margin={{ top: 16, right: 12, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#4f67e8" stopOpacity={0.15} />
                          <stop offset="95%" stopColor="#4f67e8" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} stroke="#edf0f5" strokeDasharray="4 5" />
                      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#9aa3b2', fontSize: 11 }} minTickGap={20} />
                      <YAxis yAxisId="revenue" axisLine={false} tickLine={false} width={44} tick={{ fill: '#9aa3b2', fontSize: 11 }} tickFormatter={(value) => value === 0 ? '$0' : `$${Math.round(value / 100) / 10}k`} />
                      <YAxis yAxisId="sales" orientation="right" axisLine={false} tickLine={false} width={30} tick={{ fill: '#9aa3b2', fontSize: 11 }} />
                      <ChartTooltip
                        cursor={{ stroke: '#cbd2e0', strokeDasharray: '4 4' }}
                        contentStyle={{ border: '1px solid #e8ebf2', borderRadius: 10, boxShadow: '0 8px 24px rgba(32,43,70,.10)' }}
                        formatter={(value, name) => [name === 'Revenue' ? formatCurrency(value) : `${value} units`, name]}
                      />
                      <ReferenceLine yAxisId="revenue" y={0} stroke="#edf0f5" />
                      <Area yAxisId="revenue" type="monotone" dataKey="revenue" stroke="none" fill="url(#revenueFill)" />
                      <Line yAxisId="revenue" type="monotone" dataKey="revenue" name="Revenue" stroke="#4f67e8" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#4f67e8', stroke: '#fff', strokeWidth: 3 }} />
                      <Line yAxisId="sales" type="monotone" dataKey="sales" name="Units sold" stroke="#20a779" strokeWidth={2.5} dot={false} activeDot={{ r: 5, fill: '#20a779', stroke: '#fff', strokeWidth: 3 }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </ChartCard>

            <ChartCard title="Order status" subtitle="Status distribution">
              <Box className="status-chart-wrap">
                {filteredOrders.length === 0 ? (
                  <Box className="empty-chart">No orders match these filters.</Box>
                ) : (
                  <>
                    <Box className="pie-chart">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={66} outerRadius={88} paddingAngle={4} stroke="none">
                            {statusData.map((item) => <Cell key={item.name} fill={statusColors[item.name]} />)}
                          </Pie>
                          <ChartTooltip
                            contentStyle={{ border: '1px solid #e8ebf2', borderRadius: 10 }}
                            formatter={(value, name) => [`${value} orders`, name]}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <Box className="pie-center">
                        <Typography>{filteredOrders.length}</Typography>
                        <span>Orders</span>
                      </Box>
                    </Box>
                    <Box className="status-legend">
                      {statusData.map((item) => {
                        const percent = filteredOrders.length ? Math.round((item.value / filteredOrders.length) * 100) : 0
                        return (
                          <Box className="status-legend-row" key={item.name}>
                            <span className="legend-dot" style={{ backgroundColor: statusColors[item.name] }} />
                            <Typography>{item.name}</Typography>
                            <strong>{percent}%</strong>
                            <span className="status-count">{item.value}</span>
                          </Box>
                        )
                      })}
                    </Box>
                  </>
                )}
              </Box>
            </ChartCard>
          </Box>

          <Paper className="panel orders-panel" elevation={0} id="recent-orders">
            <Box className="panel-heading orders-heading">
              <Box>
                <Typography component="h2" className="panel-title">Recent orders</Typography>
                <Typography className="panel-subtitle">
                  Showing {recentOrders.length} of {filteredOrders.length} orders for {periodLabel}
                </Typography>
              </Box>
              <Button
                className="view-orders-button"
                endIcon={<ChevronRightRounded />}
                onClick={() => {
                  setShowAllOrders((isShowingAll) => !isShowingAll)
                  setPage(0)
                }}
              >
                {showAllOrders ? 'Show recent' : 'View all orders'}
              </Button>
            </Box>
            {recentOrders.length === 0 ? (
              <Box className="empty-table">
                <Typography>No orders found</Typography>
                <Typography>Try changing your date range or filters.</Typography>
              </Box>
            ) : (
              <TableContainer className="table-scroll">
                <Table aria-label="Recent orders">
                  <TableHead>
                    <TableRow>
                      <TableCell>ORDER</TableCell>
                      <TableCell>CUSTOMER</TableCell>
                      <TableCell>PRODUCT</TableCell>
                      <TableCell>DATE</TableCell>
                      <TableCell>AMOUNT</TableCell>
                      <TableCell>STATUS</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recentOrders.map((order) => (
                      <TableRow hover key={order.id}>
                        <TableCell><Typography className="order-id">#{order.id}</Typography></TableCell>
                        <TableCell>
                          <Box className="customer-cell">
                            <Avatar className="customer-avatar">{order.customer.split(' ').map((part) => part[0]).join('')}</Avatar>
                            <Typography>{order.customer}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box className="product-cell">
                            <Typography>{order.product}</Typography>
                            <span>{order.category} · {order.quantity} {order.quantity === 1 ? 'item' : 'items'}</span>
                          </Box>
                        </TableCell>
                        <TableCell className="date-cell">{formatDate(order.date)}</TableCell>
                        <TableCell className="amount-cell">{formatCurrency(order.amount)}</TableCell>
                        <TableCell><StatusChip status={order.status} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
            <Box className="table-footer">
              <Typography>
                {filteredOrders.length
                  ? `Showing ${showAllOrders ? 1 : page * pageSize + 1}–${showAllOrders ? filteredOrders.length : Math.min((page + 1) * pageSize, filteredOrders.length)} of ${filteredOrders.length} results`
                  : 'No results'}
              </Typography>
              <Stack direction="row" spacing={1}>
                <Button
                  className="pagination-button"
                  disabled={showAllOrders || page === 0}
                  onClick={() => setPage((currentPage) => Math.max(0, currentPage - 1))}
                >
                  Previous
                </Button>
                <Button
                  className="pagination-button"
                  disabled={showAllOrders || page >= pageCount - 1}
                  onClick={() => setPage((currentPage) => Math.min(pageCount - 1, currentPage + 1))}
                >
                  Next
                </Button>
              </Stack>
            </Box>
          </Paper>

          <Box className="footer-note">
            <Typography>© 2026 Orderly Analytics</Typography>
            <Typography>Data refreshed just now</Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}

export default App
