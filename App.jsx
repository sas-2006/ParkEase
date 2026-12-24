import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import {
  Car, Bike, MapPin, CalendarDays, User, LogOut,
  LayoutDashboard, Search, ChevronRight, CheckCircle,
  Menu, X, ParkingCircle, Wallet, Users, ShieldCheck,
  BarChart3, History, IndianRupee, Clock, Receipt
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import './App.css'

const initialLocations = [
  { id: 1, name: 'T Nagar Parking', area: 'T Nagar, Chennai', price: 40, total: 25, available: 18, coords: [13.0418, 80.2341] },
  { id: 2, name: 'Velachery Parking', area: 'Velachery, Chennai', price: 30, total: 20, available: 12, coords: [12.9815, 80.2180] },
  { id: 3, name: 'Egmore Parking', area: 'Egmore, Chennai', price: 35, total: 15, available: 9, coords: [13.0787, 80.2600] },
  { id: 4, name: 'Airport Parking', area: 'Meenambakkam, Chennai', price: 50, total: 30, available: 22, coords: [12.9941, 80.1709] }
]

const vehicles = [
  { name: 'Bicycle', Icon: Bike },
  { name: 'Motorbike', Icon: Bike },
  { name: 'Car', Icon: Car }
]

const defaultCustomers = [
  { id: 'user1', name: 'Demo User 1', password: 'u123' },
  { id: 'user2', name: 'Demo User 2', password: 'u123' },
  { id: 'user3', name: 'Demo User 3', password: 'u123' }
]

const defaultAdmins = [
  { id: 'admin', password: 'a123', role: 'Admin' },
  { id: 'sadmin', password: 's123', role: 'Super Admin' }
]

const money = value =>
  `₹${Number(value || 0).toLocaleString('en-IN')}`

function loadSavedData(key, fallback) {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Could not save ${key}`, error)
  }
}

function loadCustomers() {
  const saved = loadSavedData('parkease_customers', null)

  if (!Array.isArray(saved)) return defaultCustomers

  return saved.map((customer, index) => {
    if (typeof customer === 'string') {
      return { id: customer, name: customer, password: 'u123' }
    }

    return {
      id: customer.id || `user${index + 1}`,
      name: customer.name || customer.id || 'Customer',
      password: customer.password || 'u123'
    }
  })
}

function loadAdmins() {
  const saved = loadSavedData('parkease_admins', null)

  if (!Array.isArray(saved)) return defaultAdmins

  const migrated = saved.map(admin => {
    if (typeof admin === 'string') {
      const id = admin.toLowerCase()
      return {
        id,
        password: id === 'sadmin' ? 's123' : 'a123',
        role: id === 'sadmin' ? 'Super Admin' : 'Admin'
      }
    }

    return {
      id: admin.id,
      password: admin.password || 'a123',
      role: admin.role || 'Admin'
    }
  })

  if (!migrated.some(admin => admin.id === 'admin')) {
    migrated.unshift(defaultAdmins[0])
  }

  if (!migrated.some(admin => admin.id === 'sadmin')) {
    migrated.push(defaultAdmins[1])
  }

  return migrated
}

export default function App() {
  const [page, setPage] = useState('welcome')
  const [portal, setPortal] = useState('customer')
  const [vehicle, setVehicle] = useState('Car')

  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [currentUser, setCurrentUser] = useState('')
  const [role, setRole] = useState('')
  const [error, setError] = useState('')

  const [registerMode, setRegisterMode] = useState(false)
  const [newName, setNewName] = useState('')
  const [newId, setNewId] = useState('')
  const [newPassword, setNewPassword] = useState('')

  const [customers, setCustomers] = useState(loadCustomers)
  const [admins, setAdmins] = useState(loadAdmins)
  const [adminDraft, setAdminDraft] = useState('')
  const [adminPasswordDraft, setAdminPasswordDraft] = useState('')

  const [locations, setLocations] = useState(() =>
    loadSavedData('parkease_locations', initialLocations)
  )

  const [location, setLocation] = useState(() => {
    const saved = loadSavedData('parkease_locations', initialLocations)
    return saved[0] || initialLocations[0]
  })

  const [selectedSlot, setSelectedSlot] = useState(null)
  const [date, setDate] = useState(new Date().toLocaleDateString('en-CA'))
  const [time, setTime] = useState('10:00')
  const [duration, setDuration] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState('UPI')

  const [bookings, setBookings] = useState(() =>
    loadSavedData('parkease_bookings', [])
  )

  const [pendingBooking, setPendingBooking] = useState(null)
  const [activeTab, setActiveTab] = useState('Overview')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [searchParking, setSearchParking] = useState('')
  const [bookingFilter, setBookingFilter] = useState('All')
  const [editName, setEditName] = useState('')
  const [profileEditing, setProfileEditing] = useState(false)

  // Save data in this browser.
  useEffect(() => saveData('parkease_customers', customers), [customers])
  useEffect(() => saveData('parkease_admins', admins), [admins])
  useEffect(() => saveData('parkease_locations', locations), [locations])
  useEffect(() => saveData('parkease_bookings', bookings), [bookings])

  useEffect(() => {
    const updated = locations.find(item => item.id === location.id)
    if (updated && updated !== location) setLocation(updated)
  }, [locations, location.id, location])

  const isCustomer = page === 'customer'
  const isAdmin = page === 'admin'
  const isSuper = page === 'superadmin'
  const isDashboard = isCustomer || isAdmin || isSuper
  const isStaff = isAdmin || isSuper

  const customerBookings = bookings.filter(
    booking => booking.customer === currentUser
  )

  const totalRevenue = bookings.reduce(
    (sum, booking) => sum + Number(booking.amount || 0),
    0
  )

  const currentCustomer = customers.find(
    customer => customer.id === currentUser
  )

  const tabs = isCustomer
    ? [
        ['Overview', LayoutDashboard],
        ['Find Parking', Search],
        ['My Bookings', CalendarDays],
        ['Payment History', Wallet],
        ['My Profile', User]
      ]
    : isSuper
      ? [
          ['Overview', LayoutDashboard],
          ['Analytics', BarChart3],
          ['Parking Locations', MapPin],
          ['Bookings', CalendarDays],
          ['Customers', Users],
          ['Admin Accounts', ShieldCheck],
          ['Activity Logs', History]
        ]
      : [
          ['Overview', LayoutDashboard],
          ['Parking Locations', MapPin],
          ['Bookings', CalendarDays],
          ['Customers', Users],
          ['Payments', Wallet]
        ]

  function openPortal(type) {
    setPortal(type)
    setError('')
    setRegisterMode(false)
    setPassword('')
    setLoginId('')
    setPage(type === 'customer' ? 'vehicle' : 'login')
  }

  function login() {
    setError('')

    const enteredId = loginId.trim().toLowerCase()
    const enteredPassword = password

    if (portal === 'customer') {
      const customer = customers.find(
        item =>
          item.id.toLowerCase() === enteredId &&
          item.password === enteredPassword
      )

      if (customer) {
        setCurrentUser(customer.id)
        setRole('Customer')
        setPage('customer')
        setActiveTab('Overview')
        return
      }
    }

    if (portal === 'admin') {
      const admin = admins.find(
        item =>
          item.id.toLowerCase() === enteredId &&
          item.password === enteredPassword
      )

      if (admin) {
        setCurrentUser(admin.id)
        setRole(admin.role)

        setPage(
          admin.role === 'Super Admin' ? 'superadmin' : 'admin'
        )

        setActiveTab('Overview')
        return
      }
    }

    setError('Invalid Login ID or Password.')
  }

  function register() {
    setError('')

    const name = newName.trim()
    const id = newId.trim().toLowerCase()
    const userPassword = newPassword

    if (!name || !/^user\d+$/.test(id) || userPassword.trim().length < 4) {
      setError('Enter your name, a valid ID (example: user4) and password (minimum 4 characters).')
      return
    }

    if (customers.some(customer => customer.id.toLowerCase() === id)) {
      setError('This User ID already exists.')
      return
    }

    setCustomers(previous => [
      ...previous,
      { id, name, password: userPassword }
    ])

    setLoginId(id)
    setPassword('')
    setNewName('')
    setNewId('')
    setNewPassword('')
    setRegisterMode(false)
    setError('Account created. Please login.')
  }

  function logout() {
    setPage('welcome')
    setLoginId('')
    setPassword('')
    setCurrentUser('')
    setRole('')
    setActiveTab('Overview')
    setMobileMenu(false)
    setRegisterMode(false)
    setError('')
    setSelectedSlot(null)
    setPendingBooking(null)
  }

  function startPayment() {
    setError('')

    if (!selectedSlot) {
      setError('Please select a parking slot.')
      return
    }

    if (!date || !time) {
      setError('Please select booking date and time.')
      return
    }

    const selectedLocation = locations.find(
      item => item.id === location.id
    )

    if (!selectedLocation || selectedLocation.available <= 0) {
      setError('No parking slots are currently available.')
      return
    }

    const alreadyBooked = bookings.some(
      booking =>
        booking.locationId === location.id &&
        Number(booking.slot) === Number(selectedSlot) &&
        booking.date === date &&
        booking.status !== 'Cancelled'
    )

    if (alreadyBooked) {
      setError('This slot is already booked for the selected date.')
      setSelectedSlot(null)
      return
    }

    setPendingBooking({
      id: `PK${Date.now().toString().slice(-8)}`,
      customer: currentUser,
      location: location.name,
      area: location.area,
      locationId: location.id,
      slot: selectedSlot,
      vehicle,
      date,
      time,
      duration,
      amount: location.price * duration,
      method: paymentMethod,
      status: 'Confirmed',
      createdAt: new Date().toLocaleString()
    })

    setPage('payment')
  }

  function finishPayment() {
    if (!pendingBooking) return

    // Prevent confirming the same booking twice.
    if (bookings.some(item => item.id === pendingBooking.id)) {
      setPage('confirmation')
      return
    }

    const confirmedBooking = {
      ...pendingBooking,
      method: paymentMethod
    }

    setBookings(previous => [confirmedBooking, ...previous])

    setLocations(previous =>
      previous.map(item =>
        item.id === confirmedBooking.locationId
          ? { ...item, available: Math.max(0, item.available - 1) }
          : item
      )
    )

    setPendingBooking(confirmedBooking)
    setSelectedSlot(null)
    setPage('confirmation')
  }

  function openBooking(booking) {
    setPendingBooking(booking)
    setPage('receipt')
  }

    function downloadReceipt(booking) {
    const receipt = `
PARKEASE - BOOKING RECEIPT

Booking ID: ${booking.id}
Location: ${booking.location}
Date: ${booking.date}
Time: ${booking.time}
Slot: P-${String(booking.slot).padStart(2, '0')}
Amount: ${money(booking.amount)}
Status: ${booking.status}

Thank you for using ParkEase!
    `

    const blob = new Blob([receipt], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `ParkEase-Receipt-${booking.id}.txt`
    link.click()

    URL.revokeObjectURL(url)
  }

  function cancelBooking(bookingId) {
  const booking = bookings.find(item => item.id === bookingId)

  if (!booking || booking.status === 'Cancelled') return

  if (!window.confirm('Are you sure you want to cancel this booking?')) return

  setBookings(previous =>
    previous.map(item =>
      item.id === bookingId
        ? { ...item, status: 'Cancelled' }
        : item
    )
  )

  setLocations(previous =>
    previous.map(item =>
      item.id === booking.locationId
        ? {
            ...item,
            available: Math.min(item.total, item.available + 1)
          }
        : item
    )
  )
}

  function changeTab(tab) {
    setActiveTab(tab)
    setMobileMenu(false)
    setError('')
  }

  function updateProfile() {
  const name = editName.trim()

  if (!name) {
    setError('Enter your name.')
    return
  }

  setCustomers(previous =>
    previous.map(customer =>
      customer.id === currentUser
        ? { ...customer, name }
        : customer
    )
  )

  setProfileEditing(false)
  setError('Profile updated successfully.')
}

  function addAdmin() {
    const id = adminDraft.trim().toLowerCase()
    const adminPassword = adminPasswordDraft

    if (!id || adminPassword.trim().length < 4) {
      setError('Enter an Admin ID and password (minimum 4 characters).')
      return
    }

    if (admins.some(admin => admin.id.toLowerCase() === id)) {
      setError('This Admin ID already exists.')
      return
    }

    if (id === 'sadmin') {
      setError('This Admin ID is reserved.')
      return
    }

    setAdmins(previous => [
      ...previous,
      { id, password: adminPassword, role: 'Admin' }
    ])

    setAdminDraft('')
    setAdminPasswordDraft('')
    setError('Admin account created successfully.')
  }

  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${location.coords[1] - 0.012}%2C${location.coords[0] - 0.009}%2C${location.coords[1] + 0.012}%2C${location.coords[0] + 0.009}&layer=mapnik&marker=${location.coords[0]}%2C${location.coords[1]}`

  return (
    <div className="app">
      <header className="topbar">
        <button
          className="brand"
          onClick={() => {
            setPage('welcome')
            setMobileMenu(false)
          }}
        >
          <span className="brand-icon">P</span>
          <span>Park<span className="cyan">Ease</span></span>
        </button>

        {isDashboard && (
          <div className="top-user">
            <span>{currentUser} · {role}</span>
            <button
              className="mobile-menu-button"
              onClick={() => setMobileMenu(value => !value)}
              aria-label="Toggle navigation"
            >
              {mobileMenu ? <X /> : <Menu />}
            </button>
          </div>
        )}
      </header>

      <AnimatePresence mode="wait">
        {page === 'welcome' && (
          <motion.main
            key="welcome"
            className="welcome-page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="welcome-overlay" />
            <motion.div
              className="welcome-content"
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="eyebrow">SMART PARKING EXPERIENCE</span>
              <h1>ParkEase</h1>
              <p className="welcome-tagline">Find your space. Park with ease.</p>
              <p className="welcome-description">
                A smarter way to discover and reserve parking spaces.
              </p>

              <div className="portal-choice">
                <button className="portal-choice-card" onClick={() => openPortal('customer')}>
                  <User size={28} />
                  <strong>User Login</strong>
                  <span>Book your parking space</span>
                  <ChevronRight />
                </button>

                <button className="portal-choice-card" onClick={() => openPortal('admin')}>
                  <ShieldCheck size={28} />
                  <strong>Admin Login</strong>
                  <span>Manage parking operations</span>
                  <ChevronRight />
                </button>
              </div>
            </motion.div>
          </motion.main>
        )}

        {page === 'vehicle' && (
          <motion.main
            key="vehicle"
            className="center-page"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="form-card">
              <button className="back-button" onClick={() => setPage('welcome')}>
                ← Back to Home
              </button>

              <div className="portal-logo">PARK<span>EASE</span></div>
              <h2>Select Your Vehicle</h2>
              <p>Choose the vehicle you want to park.</p>

              <div className="vehicle-grid">
                {vehicles.map(({ name, Icon }) => (
                  <button
                    key={name}
                    className={`vehicle-card ${vehicle === name ? 'selected' : ''}`}
                    onClick={() => setVehicle(name)}
                  >
                    <Icon size={34} />
                    <strong>{name}</strong>
                    <small>{vehicle === name ? '✓ Selected' : 'Choose vehicle'}</small>
                  </button>
                ))}
              </div>

              <button
                className="primary-button full-button"
                onClick={() => {
                  setPortal('customer')
                  setPage('login')
                  setError('')
                }}
              >
                Continue to Login <ChevronRight />
              </button>
            </div>
          </motion.main>
        )}

        {page === 'login' && (
          <motion.main
            key="login"
            className="center-page"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="form-card">
              <button
                className="back-button"
                onClick={() => setPage(portal === 'customer' ? 'vehicle' : 'welcome')}
              >
                ← Back
              </button>

              <div className="portal-logo">PARK<span>EASE</span></div>
              <h2>
                {registerMode
                  ? 'Create User Account'
                  : portal === 'customer' ? 'User Login' : 'Admin Login'}
              </h2>
              <p>
                {portal === 'customer'
                  ? `Selected vehicle: ${vehicle}`
                  : 'Admin and Super Admin access'}
              </p>

              {registerMode && (
                <>
                  <label>Full Name</label>
                  <input
                    value={newName}
                    onChange={event => setNewName(event.target.value)}
                    placeholder="Enter your name"
                  />
                </>
              )}

              <label>Login ID</label>
              <input
                value={registerMode ? newId : loginId}
                onChange={event =>
                  registerMode
                    ? setNewId(event.target.value)
                    : setLoginId(event.target.value)
                }
                placeholder="Enter Login ID"
              />

              <label>Password</label>
              <input
                type="password"
                value={registerMode ? newPassword : password}
                onChange={event =>
                  registerMode
                    ? setNewPassword(event.target.value)
                    : setPassword(event.target.value)
                }
                onKeyDown={event =>
                  event.key === 'Enter' && (registerMode ? register() : login())
                }
                placeholder="Enter Password"
              />

              {error && (
                <p className={error.startsWith('Account') || error.startsWith('Admin account') ? 'info-message' : 'error-message'}>
                  {error}
                </p>
              )}

              <button
                className="primary-button full-button"
                onClick={registerMode ? register : login}
              >
                {registerMode ? 'Create Account' : 'Login'} <ChevronRight />
              </button>

              {portal === 'customer' && (
                <button
                  className="text-button"
                  onClick={() => {
                    setRegisterMode(value => !value)
                    setError('')
                  }}
                >
                  {registerMode ? 'Already registered? Login' : 'New customer? Create an account'}
                </button>
              )}

              <div className="demo-hint">
                {portal === 'customer'
                  ? 'Demo: user1 / u123'
                  : 'Admin: admin / a123 | Super Admin: sadmin / s123'}
              </div>
            </div>
          </motion.main>
        )}

        {page === 'payment' && pendingBooking && (
          <motion.main
            key="payment"
            className="center-page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="form-card">
              <button className="back-button" onClick={() => setPage('customer')}>
                ← Back to Dashboard
              </button>

              <h2>Confirm Your Payment</h2>
              <p>Review your booking details.</p>

              <div className="payment-summary">
                <p><span>Location</span><strong>{pendingBooking.location}</strong></p>
                <p><span>Vehicle</span><strong>{pendingBooking.vehicle}</strong></p>
                <p><span>Parking Slot</span><strong>P-{String(pendingBooking.slot).padStart(2, '0')}</strong></p>
                <p><span>Date</span><strong>{pendingBooking.date}</strong></p>
                <p><span>Time</span><strong>{pendingBooking.time}</strong></p>
                <p><span>Duration</span><strong>{pendingBooking.duration} hour(s)</strong></p>
                <p className="total-line"><span>Total</span><strong>{money(pendingBooking.amount)}</strong></p>
              </div>

              <label>Payment Method</label>
              <select value={paymentMethod} onChange={event => setPaymentMethod(event.target.value)}>
                <option>UPI</option>
                <option>Card</option>
                <option>Net Banking</option>
                <option>Cash at Parking</option>
              </select>

              <p className="demo-note">Demo payment only. No actual money will be charged.</p>

              <button className="primary-button full-button" onClick={finishPayment}>
                Confirm Demo Payment <CheckCircle />
              </button>
            </div>
          </motion.main>
        )}

        {page === 'confirmation' && pendingBooking && (
          <motion.main
            key="confirmation"
            className="center-page"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="form-card confirmation-card">
              <CheckCircle className="success-icon" size={55} />
              <h2>Booking Confirmed!</h2>
              <p>Your demo parking booking is successful.</p>

              <div className="qr-wrap">
                <QRCodeSVG
                  value={JSON.stringify({
                    bookingId: pendingBooking.id,
                    customer: pendingBooking.customer,
                    location: pendingBooking.location,
                    slot: pendingBooking.slot,
                    date: pendingBooking.date
                  })}
                  size={180}
                  bgColor="#ffffff"
                  fgColor="#071222"
                />
              </div>

              <h3>{pendingBooking.id}</h3>
              <p>{pendingBooking.location}</p>
              <p>Slot: P-{String(pendingBooking.slot).padStart(2, '0')}</p>
              <p>Date: {pendingBooking.date} · {pendingBooking.time}</p>
              <h2 className="cyan">{money(pendingBooking.amount)}</h2>

              <button
                className="primary-button full-button"
                onClick={() => {
                  setPage('customer')
                  setActiveTab('My Bookings')
                }}
              >
                View My Bookings
              </button>
            </div>
          </motion.main>
        )}

        {page === 'receipt' && pendingBooking && (
          <motion.main
            key="receipt"
            className="center-page"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="form-card">
              <h2><Receipt /> Booking Receipt</h2>

              <div className="payment-summary">
                <p><span>Booking ID</span><strong>{pendingBooking.id}</strong></p>
                <p><span>Customer</span><strong>{pendingBooking.customer}</strong></p>
                <p><span>Location</span><strong>{pendingBooking.location}</strong></p>
                <p><span>Slot</span><strong>P-{String(pendingBooking.slot).padStart(2, '0')}</strong></p>
                <p><span>Date</span><strong>{pendingBooking.date}</strong></p>
                <p><span>Time</span><strong>{pendingBooking.time}</strong></p>
                <p><span>Payment</span><strong>{pendingBooking.method}</strong></p>
                <p className="total-line"><span>Amount</span><strong>{money(pendingBooking.amount)}</strong></p>
              </div>

              <button className="primary-button full-button" onClick={() => window.print()}>
                Print Receipt
              </button>
              <button className="text-button" onClick={() => setPage('customer')}>
                Back to Dashboard
              </button>
            </div>
          </motion.main>
        )}

        {isDashboard && (
          <motion.main
            key="dashboard"
            className="dashboard-layout"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
              <div className="side-heading">MENU</div>

              {tabs.map(([name, Icon]) => (
                <button
                  key={name}
                  className={`side-link ${activeTab === name ? 'active' : ''}`}
                  onClick={() => changeTab(name)}
                >
                  <Icon size={18} /> {name}
                </button>
              ))}

              <button className="side-link logout-link" onClick={logout}>
                <LogOut size={18} /> Logout
              </button>
            </aside>

            <section className="dashboard-content">
              <div className="dashboard-header">
                <div>
                  <span className="eyebrow">PARKEASE / {activeTab.toUpperCase()}</span>
                  <h2>{activeTab === 'Overview' ? `Welcome, ${currentCustomer?.name || currentUser}` : activeTab}</h2>
                  <p>
                    {isSuper
                      ? 'System-wide control and reporting'
                      : isAdmin
                        ? 'Manage parking operations'
                        : 'Manage your parking experience'}
                  </p>
                </div>
              </div>

              {activeTab === 'Overview' && (
                <>
                  <div className="dashboard-banner">
                    <div>
                      <span>YOUR PARKING JOURNEY STARTS HERE</span>
                      <h2>{isStaff ? 'Parking operations at a glance' : 'Park smarter. Move easier.'}</h2>
                      <p>
                        {isStaff
                          ? 'Review bookings, locations and system activity.'
                          : 'Find a location and reserve your parking space.'}
                      </p>
                      {isCustomer && (
                        <button className="primary-button" onClick={() => changeTab('Find Parking')}>
                          Find Parking <ChevronRight />
                        </button>
                      )}
                    </div>
                    <ParkingCircle size={65} />
                  </div>

                  <div className="stats-grid">
  {(isCustomer
    ? [
        ['My Bookings', customerBookings.length, CalendarDays],
        ['Locations', locations.length, MapPin],
        ['Vehicle', vehicle, Car],
        ['Account', 'Active', CheckCircle]
      ]
    : [
        ['Locations', locations.length, MapPin],
        ['Total Slots', locations.reduce((s, l) => s + l.total, 0), ParkingCircle],
        ['Bookings', bookings.length, CalendarDays],
        ['Revenue', money(totalRevenue), IndianRupee],
        ...(isStaff ? [
          ['Daily Bookings', bookings.filter(b => b.date === new Date().toISOString().slice(0, 10) && b.status !== 'Cancelled').length, CalendarDays],
          ['Daily Revenue', money(bookings.filter(b => b.date === new Date().toISOString().slice(0, 10) && b.status !== 'Cancelled').reduce((sum, b) => sum + Number(b.amount || 0), 0)), IndianRupee]
        ] : []),
        ...(isSuper ? [['Customers', customers.length, Users], ['Admins', admins.length, ShieldCheck]] : [])
      ]
  ).map(([label, value, Icon]) => (
    <div className="stat-card" key={label}>
      <Icon size={23} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  ))}
</div>

                  <h3 className="section-title">Quick Access</h3>
                  <div className="quick-grid">
                    {(isCustomer
                      ? ['Find Parking', 'My Bookings', 'Payment History']
                      : isSuper
                        ? ['Analytics', 'Admin Accounts', 'Activity Logs']
                        : ['Parking Locations', 'Bookings', 'Customers']
                    ).map(item => (
                      <button key={item} className="quick-card" onClick={() => changeTab(item)}>
                        <span>{item}</span><ChevronRight />
                      </button>
                    ))}
                  </div>
                </>
              )}

              {activeTab === 'Find Parking' && isCustomer && (
                <>
                  <h3 className="section-title">Choose Parking Location</h3>
                  <input
                  type="text"
                  placeholder="Search parking location..."
                  value={searchParking}
                  onChange={event => setSearchParking(event.target.value)}
                  />

                  <div className="location-grid">
                    {locations
                      .filter(item =>
                        `${item.name} ${item.area}`
                          .toLowerCase()
                            .includes(searchParking.toLowerCase())
                      )
                      .map(item => (
                        <button
                          key={item.id}
                          className={`location-card ${location.id === item.id ? 'selected' : ''}`}
                          onClick={() => {
                            setLocation(item)
                            setSelectedSlot(null)
                          }}
                          >
                            <MapPin size={20} />
                            <strong>{item.name}</strong>
                            <span>{item.area}</span>
                            <b>{money(item.price)}/hr</b>
                            <small>{item.available} slots available</small>
                          </button>
                        ))}    
                    </div>

                  <div className="map-panel">
                    <iframe title="Parking location map" src={mapUrl} loading="lazy" />
                  </div>

                  <h3 className="section-title">Booking Details</h3>

                  <div className="date-time-row">
                    <label>
                      Date
                      <input
                        type="date"
                        min={new Date().toLocaleDateString('en-CA')}
                        value={date}
                        onChange={event => setDate(event.target.value)}
                      />
                    </label>

                    <label>
                      Start Time
                      <input type="time" value={time} onChange={event => setTime(event.target.value)} />
                    </label>

                    <label>
                      Duration
                      <select value={duration} onChange={event => setDuration(Number(event.target.value))}>
                        {[1, 2, 3, 4, 5, 6, 8, 12].map(number => (
                          <option key={number} value={number}>{number} hour(s)</option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Vehicle
                      <select value={vehicle} onChange={event => setVehicle(event.target.value)}>
                        {vehicles.map(item => <option key={item.name}>{item.name}</option>)}
                      </select>
                    </label>
                  </div>

                  <h3 className="section-title">Choose Your Slot</h3>
                  <p className="slot-legend">🟢 Available · 🔴 Occupied · 🔵 Selected</p>

                  <div className="slot-grid">
  {Array.from(
    { length: Math.min(location.total, 20) },
    (_, index) => index + 1
  ).map(id => {
    const bookedForDate = bookings.some(
      booking =>
        booking.locationId === location.id &&
        Number(booking.slot) === id &&
        booking.date === date &&
        booking.status !== 'Cancelled'
    )

    const occupied = bookedForDate || [3, 8, 14].includes(id)

    return (
      <button
        key={id}
        disabled={occupied}
        className={`slot ${occupied ? 'occupied' : ''} ${selectedSlot === id ? 'chosen' : ''}`}
        onClick={() => setSelectedSlot(id)}
        title={occupied ? 'Occupied' : 'Available'}
      >
        P-{String(id).padStart(2, '0')}
        <small>{occupied ? 'Occupied' : 'Available'}</small>
      </button>
    )
  })}
</div>
                  {error && <p className="error-message">{error}</p>}

                  <div className="booking-summary">
                    <p><span>Location</span><strong>{location.name}</strong></p>
                    <p><span>Vehicle</span><strong>{vehicle}</strong></p>
                    <p>
                      <span>Slot</span>
                      <strong>{selectedSlot ? `P-${String(selectedSlot).padStart(2, '0')}` : 'Not selected'}</strong>
                    </p>
                    <p><span>Estimated Total</span><strong>{money(location.price * duration)}</strong></p>

                    <button
                      className="primary-button full-button"
                      disabled={!selectedSlot}
                      onClick={startPayment}
                    >
                      Continue to Payment <ChevronRight />
                    </button>
                  </div>
                </>
              )}

              {activeTab === 'My Bookings' && isCustomer && (
                <div className="panel">
                  <h3>My Bookings</h3>
                  {customerBookings.length === 0
                    ? <p className="empty-state">No bookings yet. Find a parking space to get started.</p>
                    : customerBookings.map(booking => (
                        <div className="booking-row" key={booking.id}>
                          <div>
                            <strong>{booking.location}</strong>
                            <span>{booking.id} · {booking.date} · {booking.time}</span>
                            <span>Slot P-{String(booking.slot).padStart(2, '0')}</span>
                          </div>
                          <div>
                            <strong>{money(booking.amount)}</strong>
                            <span className="status-pill">{booking.status}</span>
                            <button className="small-button" onClick={() => openBooking(booking)}>
                              View Receipt
                            </button>
                            <button
  className="small-button"
  onClick={() => downloadReceipt(booking)}
>
  Download Receipt
</button>
                          </div>
                        </div>
                      ))}
                </div>
              )}

              {activeTab === 'Payment History' && isCustomer && (
                <div className="panel">
                  <h3>Payment History</h3>
                  {customerBookings.length === 0
                    ? <p className="empty-state">No payment records yet.</p>
                    : [...customerBookings]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map(booking => (
                        <div className="booking-row" key={booking.id}>
                          <div>
                            <strong>{booking.id}</strong>
                            <span>{booking.createdAt} · {booking.method}</span>
                          </div>
                          <strong>{money(booking.amount)}</strong>
                        </div>
                      ))}
                </div>
              )}

              {activeTab === 'My Profile' && isCustomer && (
                <div className="panel profile-panel">
                  <User size={40} />
                  <h3>{currentCustomer?.name || currentUser}</h3>
                  <p>Login ID: {currentUser}</p>
                  <p>Role: {role}</p>
                  <p>Vehicle preference: {vehicle}</p>
                  <p>Account: Active demo account</p>
                </div>
              )}

              {activeTab === 'Parking Locations' && isStaff && (
  <div className="location-grid">
    {locations.map(item => (
      <div className="location-card" key={item.id}>
        <MapPin />
        <strong>{item.name}</strong>
        <span>{item.area}</span>

        <b>{item.available} available / {item.total} total</b>
        <small>{money(item.price)} per hour</small>

        <label>Update Total Slots</label>
        <input
          type="number"
          min="1"
          value={item.total}
          onChange={event => {
            const total = Math.max(1, Number(event.target.value) || 1)
            setLocations(previous =>
              previous.map(locationItem =>
                locationItem.id === item.id
                  ? {
                      ...locationItem,
                      total,
                      available: Math.min(locationItem.available, total)
                    }
                  : locationItem
              )
            )
          }}
        />

        <label>Update Price Per Hour</label>
        <input
          type="number"
          min="0"
          value={item.price}
          onChange={event => {
            const price = Math.max(0, Number(event.target.value) || 0)
            setLocations(previous =>
              previous.map(locationItem =>
                locationItem.id === item.id
                  ? { ...locationItem, price }
                  : locationItem
              )
            )
          }}
        />
      </div>
    ))}
  </div>
)}

              {activeTab === 'Bookings' && isStaff && (
                <div className="panel">
                  <h3>All Bookings</h3>
                  {bookings.length === 0
                    ? <p className="empty-state">No bookings available yet.</p>
                    : bookings.map(booking => (
                        <div className="booking-row" key={booking.id}>
                          <div>
                            <strong>{booking.id} · {booking.location}</strong>
                            <span>{booking.customer} · {booking.date} · Slot {booking.slot}</span>
                          </div>
                          <strong>{money(booking.amount)}</strong>
                        </div>
                      ))}
                </div>
              )}

              {activeTab === 'Customers' && isStaff && (
                <div className="panel">
                  <h3>Registered Customers</h3>
                  {customers.map(customer => (
                    <div className="booking-row" key={customer.id}>
                      <strong>{customer.name}</strong>
                      <span>{customer.id} · Customer account</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'Payments' && isAdmin && (
                <div className="panel">
                  <h3>Payment Records</h3>
                  {bookings.length === 0
                    ? <p className="empty-state">No payment records.</p>
                    : bookings.map(booking => (
                        <div className="booking-row" key={booking.id}>
                          <div>
                            <strong>{booking.id}</strong>
                            <span>{booking.customer} · {booking.method}</span>
                          </div>
                          <strong>{money(booking.amount)}</strong>
                        </div>
                      ))}
                </div>
              )}

              {activeTab === 'Analytics' && isSuper && (
                <>
                  <div className="stats-grid">
                    <div className="stat-card">
                      <IndianRupee />
                      <span>Demo Revenue</span>
                      <strong>{money(totalRevenue)}</strong>
                    </div>
                    <div className="stat-card">
                      <CalendarDays />
                      <span>Total Bookings</span>
                      <strong>{bookings.length}</strong>
                    </div>
                    <div className="stat-card">
                      <Users />
                      <span>Customers</span>
                      <strong>{customers.length}</strong>
                    </div>
                    <div className="stat-card">
                      <ShieldCheck />
                      <span>Admins</span>
                      <strong>{admins.length}</strong>
                    </div>
                  </div>

                  <div className="panel">
                    <h3>Parking Location Summary</h3>
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Location</th>
                            <th>Total Slots</th>
                            <th>Available</th>
                            <th>Occupied</th>
                            <th>Rate/hr</th>
                          </tr>
                        </thead>
                        <tbody>
                          {locations.map(item => (
                            <tr key={item.id}>
                              <td>{item.name}</td>
                              <td>{item.total}</td>
                              <td>{item.available}</td>
                              <td>{item.total - item.available}</td>
                              <td>{money(item.price)}</td>
                            </tr>    ))}
                          
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'Admin Accounts' && isSuper && (
                <div className="panel">
                  <h3>Admin Accounts & Permissions</h3>
                  <p className="demo-note">
                    Demo admin account management. Production requires server-side permissions.
                  </p>

                  <div className="inline-form">
                    <input
                      value={adminDraft}
                      onChange={event => setAdminDraft(event.target.value)}
                      placeholder="Enter new admin ID"
                    />
                    <input
                      type="password"
                      value={adminPasswordDraft}
                      onChange={event => setAdminPasswordDraft(event.target.value)}
                      placeholder="Enter admin password"
                    />
                    <button className="primary-button" onClick={addAdmin}>
                      Add Admin
                    </button>
                  </div>

                  {error && <p className={error.startsWith('Admin account') ? 'info-message' : 'error-message'}>{error}</p>}

                  {admins.map(admin => (
                    <div className="booking-row" key={admin.id}>
                      <div>
                        <strong>{admin.id}</strong>
                        <span>{admin.role} account · Operations access</span>
                      </div>
                      <ShieldCheck />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'Activity Logs' && isSuper && (
                <div className="panel">
                  <h3>Activity Logs</h3>
                  <div className="booking-row">
                    <div>
                      <strong>Super Admin Login</strong>
                      <span>Current demo session</span>
                    </div>
                    <Clock size={18} />
                  </div>

                  {bookings.map(booking => (
                    <div className="booking-row" key={booking.id}>
                      <div>
                        <strong>Booking created: {booking.id}</strong>
                        <span>{booking.customer} · {booking.createdAt}</span>
                      </div>
                      <CheckCircle size={18} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  )
}