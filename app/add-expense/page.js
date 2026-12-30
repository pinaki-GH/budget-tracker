'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import AppHeader from '../../components/AppHeader'

import {
  saveExpense,
  getExpenses,
  deleteExpense,
  updateExpense
} from '../../lib/storage'

export default function AddExpense() {

  const [vendor, setVendor] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState('')
  const [type, setType] = useState('')
  const [costForMonth, setCostForMonth] = useState('')
  const [costForYear, setCostForYear] = useState('')
  const [year, setYear] = useState('')
  const [quarter, setQuarter] = useState('')
  const [project, setProject] = useState('')
  const [purpose, setPurpose] = useState('')
  const [currency, setCurrency] = useState('INR')

  const [expenses, setExpenses] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [inlineEdit, setInlineEdit] = useState(null)

  // Filters
  const [filterYear, setFilterYear] = useState(String(new Date().getFullYear()))
  const [filterQuarter, setFilterQuarter] =
    useState('')
  const [filterProject, setFilterProject] =
    useState('All Projects')
  const [filterPurpose, setFilterPurpose] =
    useState('')
  const [filterMonth, setFilterMonth] =
  useState('')
  
  useEffect(() => {
    loadExpenses()
  }, [])

  function loadExpenses() {
    setExpenses(getExpenses())
  }

  const handleSubmit = () => {

    if (
      !vendor ||
      !amount ||
      !date ||
      !year ||
      !quarter ||
      !project ||
      !purpose ||
      !type ||
      !costForMonth ||
      !costForYear
    ) {
      alert('Please fill all fields')
      return
    }

    saveExpense({
      vendor_name: vendor,
      amount: Number(amount),
      date,
      type,
      costForMonth,
      costForYear,
      year,
      quarter,
      project,
      purpose,
      currency
    })

    resetForm()
    loadExpenses()
  }

  const handleDelete = (id) => {

    if (!confirm('Delete this expense?')) return

    deleteExpense(id)
    loadExpenses()
  }

  const handleEdit = (e) => {

    setEditingId(e.id)

    setVendor(e.vendor_name)
    setAmount(e.amount)
    setDate(e.date)
    setType(e.type || '')
    setCostForMonth(e.costForMonth || '')
    setCostForYear(e.costForYear || '')
    setYear(e.year)
    setQuarter(e.quarter)
    setProject(e.project || '')
    setPurpose(e.purpose)
    setCurrency(e.currency)
  }

  const handleInlineEdit = (e) => {
  setInlineEdit({
    id: e.id,
    vendor_name: e.vendor_name || '',
    year: e.year || '',
    quarter: e.quarter || '',
    project: e.project || '',
    purpose: e.purpose || '',
    currency: e.currency || 'INR',
    amount: e.amount ?? '',
    date: e.date || '',
    type: e.type || '',
    costForMonth: e.costForMonth || '',
    costForYear: e.costForYear || ''
  })
}

const handleInlineChange = (field, value) => {
  setInlineEdit((current) => ({
    ...current,
    [field]: value
  }))
}

const handleInlineSave = () => {
  if (!inlineEdit) return

  if (
    !inlineEdit.vendor_name ||
    inlineEdit.amount === '' ||
    !inlineEdit.date ||
    !inlineEdit.year ||
    !inlineEdit.quarter ||
    !inlineEdit.project ||
    !inlineEdit.purpose ||
    !inlineEdit.type ||
    !inlineEdit.costForMonth ||
    !inlineEdit.costForYear
  ) {
    alert('Please fill all fields')
    return
  }

  updateExpense({
    ...inlineEdit,
    amount: Number(inlineEdit.amount)
  })

  setInlineEdit(null)
  loadExpenses()
}

  const handleUpdate = () => {

    updateExpense({
      id: editingId,
      vendor_name: vendor,
      amount: Number(amount),
      date,
      type,
      costForMonth,
      costForYear,
      year,
      quarter,
      project,
      purpose,
      currency
    })

    setEditingId(null)

    resetForm()
    loadExpenses()
  }

  const resetForm = () => {

    setVendor('')
    setAmount('')
    setDate('')
    setType('')
    setCostForMonth('')
    setCostForYear('')
    setYear('')
    setQuarter('')
    setProject('')
    setPurpose('')
    setCurrency('INR')
  }

  const clearFilters = () => {
  setFilterYear(String(new Date().getFullYear()))
  setFilterQuarter('')
  setFilterMonth('')
  setFilterProject('All Projects')
  setFilterPurpose('')
  }

  const quarterMonths = {
  Q1: [
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' }
  ],
  Q2: [
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' }
  ],
  Q3: [
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' }
  ],
  Q4: [
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' }
  ]
}

const allMonths = [
  ...quarterMonths.Q1,
  ...quarterMonths.Q2,
  ...quarterMonths.Q3,
  ...quarterMonths.Q4
]

const availableMonths =
  filterQuarter
    ? quarterMonths[filterQuarter]
    : allMonths
  
  // Filtered Expenses
  const filteredExpenses = expenses.filter((e) => {

  const expenseMonth =
    e.date
      ? e.date.split('-')[1]
      : ''

  return (
    (!filterYear || e.year === filterYear) &&

    (!filterQuarter ||
      e.quarter === filterQuarter) &&

    (!filterMonth ||
      expenseMonth === filterMonth) &&

    (filterProject === 'All Projects' ||
      e.project === filterProject) &&

    (!filterPurpose ||
      e.purpose.toLowerCase().includes(
        filterPurpose.toLowerCase()
      ))
  )
})

  // Totals by currency
  const expenseTotalsByCurrency = {}

  filteredExpenses.forEach((e) => {

    if (!expenseTotalsByCurrency[e.currency]) {
      expenseTotalsByCurrency[e.currency] = 0
    }

    expenseTotalsByCurrency[e.currency] +=
      Number(e.amount || 0)
  })

  const expenseTotalsText =
    Object.entries(expenseTotalsByCurrency)
      .map(([currency, total]) =>
        `${currency} ${total.toFixed(2)}`
      )
      .join(' | ')

  
  
  // Monthly Consumed Expense Chart
  // Groups by Cost for Year and Cost for Month

  const chartExpenses = expenses.filter((e) => {
    return (
      ['Consumed', 'Reversal - Correction'].includes(e.type) &&
      e.costForYear &&
      e.costForMonth &&
      (!filterYear || e.costForYear === filterYear) &&
      (!filterQuarter || e.quarter === filterQuarter) &&
      (!filterQuarter || quarterMonths[filterQuarter]?.some((month) => month.value === e.costForMonth)) &&
      (!filterMonth || e.costForMonth === filterMonth) &&
      (
        filterProject === 'All Projects' ||
        e.project === filterProject
      ) &&
      (
        !filterPurpose ||
        String(e.purpose || '')
          .toLowerCase()
          .includes(filterPurpose.toLowerCase())
      )
    )
  })

  const chartPeriods = filterYear
  ? allMonths.map((month) => ({
      value: `${filterYear}-${month.value}`,
      year: filterYear,
      month: month.value,
      label: `${month.label} ${filterYear}`
    }))
  : [
      ...new Set(
        chartExpenses.map(
          (e) => `${e.costForYear}-${e.costForMonth}`
        )
      )
    ]
      .map((periodKey) => {
        const [year, month] = periodKey.split('-')

        const monthInfo = allMonths.find(
          (item) => item.value === month
        )

        return {
          value: periodKey,
          year,
          month,
          label: monthInfo
            ? `${monthInfo.label} ${year}`
            : periodKey
        }
      })
      .sort((a, b) => a.value.localeCompare(b.value))

  const monthlyConsumedTotals = chartPeriods.map((period) => ({
    value: period.value,
    label: period.label,
    amount: chartExpenses
      .filter(
        (e) =>
          e.costForYear === period.year &&
          e.costForMonth === period.month
      )
      .reduce(
        (total, e) => total + Number(e.amount || 0),
        0
      )
  }))

  const maxMonthlyConsumed = Math.max(
    0,
    ...monthlyConsumedTotals.map((month) => month.amount)
  )

  const averageMonthlyConsumed =
    monthlyConsumedTotals.length > 0
      ? monthlyConsumedTotals.reduce(
          (sum, month) => sum + month.amount,
          0
        ) / monthlyConsumedTotals.length
      : 0

  const averageLineHeight =
    maxMonthlyConsumed > 0
      ? (averageMonthlyConsumed / maxMonthlyConsumed) * 200
      : 0
  
  const showAnnualAverage = Boolean(
  filterYear && !filterQuarter && !filterMonth
  )
  
  return (
    <div className="expense-page">

    <AppHeader />
      {/* Navigation */}
      <div className="expense-navigation">
        <Link href="/">
          <button>Dashboard</button>
        </Link>
      
        <Link href="/project-budgets" style={{ marginLeft: 10 }}>
          <button>Project Budgets</button>
        </Link>
        
        <Link href="/add-budget" style={{ marginLeft: 10 }}>
          <button>Projected Spend</button>
        </Link>

        <Link href="/executive-summary" style={{ marginLeft: 10 }}>
          <button>Executive Summary</button>
        </Link>
        
        <Link href="/forex-rates" style={{ marginLeft: 10 }}>
          <button>Forex Rates</button>
        </Link>

        <Link href="/resource-master" style={{ marginLeft: 10 }}>
          <button>Resource Master</button>
        </Link>

        <Link href="/leave-data" style={{ marginLeft: 10 }}>
          <button>Leave Data</button>
        </Link>
        
        <Link href="/projections" style={{ marginLeft: 10 }}>
          <button>Projection Planning</button>
        </Link>
        
      </div>
  
      <div className="expense-title-card">
      <h1>{editingId ? 'Edit Expense' : 'Expense Tracking'}</h1>

      {!editingId && (
        <p className="expense-page-subtitle">
          Based on Actual Consumption
        </p>
      )}
     </div>

      <div className="expense-form-card">
  <h2>{editingId ? 'Edit Expense Details' : 'Enter Expense Details'}</h2>
  <div className="expense-form-grid">

      
<div className="expense-form-field">
  <label htmlFor="vendor">Vendor</label>
  <input
    id="vendor"
    placeholder="Enter vendor name"
    value={vendor}
    onChange={(e) => setVendor(e.target.value)}
  />
</div>

<div className="expense-form-field">
  <label htmlFor="year">Expense Year</label>
  <select id="year" value={year} onChange={(e) => setYear(e.target.value)}>
    <option value="">Select Year</option>
    <option>2025</option>
    <option>2026</option>
    <option>2027</option>
  </select>
</div>

<div className="expense-form-field">
  <label htmlFor="quarter">Quarter</label>
  <select id="quarter" value={quarter} onChange={(e) => setQuarter(e.target.value)}>
    <option value="">Select Quarter</option>
    <option>Q1</option>
    <option>Q2</option>
    <option>Q3</option>
    <option>Q4</option>
  </select>
</div>

<div className="expense-form-field">
  <label htmlFor="project">Project</label>
  <input
    id="project"
    placeholder="Enter project"
    value={project}
    onChange={(e) => setProject(e.target.value)}
  />
</div>

<div className="expense-form-field">
  <label htmlFor="purpose">Purpose / Project</label>
  <input
    id="purpose"
    placeholder="Enter expense purpose"
    value={purpose}
    onChange={(e) => setPurpose(e.target.value)}
  />
</div>

<div className="expense-form-field">
  <label htmlFor="currency">Currency</label>
  <select id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
    <option value="INR">₹ INR</option>
    <option value="USD">$ USD</option>
    <option value="EUR">€ EUR</option>
    <option value="SEK">kr SEK</option>
  </select>
</div>

<div className="expense-form-field">
  <label htmlFor="amount">Amount</label>
  <input
    id="amount"
    placeholder="Enter amount"
    type="number"
    value={amount}
    onChange={(e) => setAmount(e.target.value)}
  />
</div>

<div className="expense-form-field">
  <label htmlFor="date">Booking Date</label>
  <input
    id="date"
    type="date"
    value={date}
    onChange={(e) => setDate(e.target.value)}
  />
</div>

<div className="expense-form-field">
  <label htmlFor="type">Expense Type</label>
  <select id="type" value={type} onChange={(e) => setType(e.target.value)}>
    <option value="">Select Type</option>
    <option value="Consumed">Consumed</option>
    <option value="Accrual">Accrual</option>
    <option value="Reversal - Accrual">Reversal - Accrual</option>
    <option value="Reversal - Correction">Reversal - Correction</option>
  </select>
</div>

<div className="expense-form-field">
  <label htmlFor="costForMonth">Cost for Month</label>
  <select
    id="costForMonth"
    value={costForMonth}
    onChange={(e) => setCostForMonth(e.target.value)}
  >
    <option value="">Select Cost for Month</option>
    {allMonths.map((month) => (
      <option key={month.value} value={month.value}>
        {month.label}
      </option>
    ))}
  </select>
</div>

<div className="expense-form-field">
  <label htmlFor="costForYear">Cost for Year</label>
  <select
    id="costForYear"
    value={costForYear}
    onChange={(e) => setCostForYear(e.target.value)}
  >
    <option value="">Select Cost for Year</option>
    <option value="2025">2025</option>
    <option value="2026">2026</option>
    <option value="2027">2027</option>
  </select>
</div>

      </div>

  <div className="expense-form-actions">
    {editingId ? (
      <button onClick={handleUpdate}>Update Expense</button>
    ) : (
      <button onClick={handleSubmit}>Save Expense</button>
    )}
  </div>
</div>

      <hr style={{ margin: '30px 0' }} />

    <div className="expense-table-card">
    
      <h2>
        Net Expenses
        {expenseTotalsText &&
          ` (${expenseTotalsText})`}
      </h2>

      {/* Filters */}
      <div style={{ marginBottom: 20 }}>

        <select
          value={filterYear}
          onChange={(e) =>
            setFilterYear(e.target.value)
          }
        >
          <option value="">All Years</option>
          <option>2025</option>
          <option>2026</option>
          <option>2027</option>
        </select>

        <select
  value={filterQuarter}
  onChange={(e) => {
  setFilterQuarter(e.target.value)
  setFilterMonth('')
}}
  style={{ marginLeft: 10 }}
>
  <option value="">All Quarters</option>
  <option>Q1</option>
  <option>Q2</option>
  <option>Q3</option>
  <option>Q4</option>
</select>

<select
  value={filterMonth}
  onChange={(e) =>
    setFilterMonth(e.target.value)
  }
  style={{ marginLeft: 10 }}
>
  <option value="">
    All Months
  </option>

  {availableMonths.map((month) => (
    <option
      key={month.value}
      value={month.value}
    >
      {month.label}
    </option>
  ))}
</select>

        <select
          value={filterProject}
          onChange={(e) =>
            setFilterProject(e.target.value)
          }
          style={{ marginLeft: 10 }}
        >
          <option>All Projects</option>

          {[
            ...new Set(
              expenses
                .map((e) => e.project)
                .filter(Boolean)
            )
          ].map((project) => (
            <option
              key={project}
              value={project}
            >
              {project}
            </option>
          ))}
        </select>

        <input
          placeholder="Search purpose"
          value={filterPurpose}
          onChange={(e) =>
            setFilterPurpose(e.target.value)
          }
          style={{ marginLeft: 10 }}
        />

        <button
          onClick={clearFilters}
          style={{ marginLeft: 10 }}
        >
          Clear Filter
        </button>
      </div>
     
      
      {/* Monthly Consumed Expenses Chart */}

        <div className="expense-chart-card">
          
        <h2>Monthly Consumed Expenses (SEK) - {filterYear || 'All Years'}</h2>

        <p style={{ color: '#666', fontSize: 13 }}>
          Based on Cost for Month. Only Consumed & Reversal-Correction expenses are included.
        </p>

        {chartExpenses.length === 0 ? (
          <p>No Consumed expenses found for the selected filters.</p>
        ) : (
          <div
            style={{
              display: 'flex',
              position: 'relative',
              alignItems: 'flex-end',
              gap: 12,
              height: 280,
              padding: '20px 10px 0',
              overflowX: 'auto',
              borderBottom: '1px solid #999'
            }}
          >
            
          {showAnnualAverage && averageMonthlyConsumed > 0 && (
  <div
    title={`Average monthly consumption: SEK ${averageMonthlyConsumed.toFixed(2)}`}
    style={{
      position: 'absolute',
      left: 10,
      right: 10,
      bottom: `${averageLineHeight + 34}px`,
      borderTop: '2px dashed #E67E22',
      pointerEvents: 'none',
      zIndex: 2
    }}
  />
)}
          
          {monthlyConsumedTotals.map((month) => {
              const barHeight =
                maxMonthlyConsumed > 0
                  ? (month.amount / maxMonthlyConsumed) * 200
                  : 0

              return (
                <div
                  key={month.value}
                  style={{
                    minWidth: 65,
                    flex: 1,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    alignItems: 'center'
                  }}
                >
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      marginBottom: 5,
                      whiteSpace: 'nowrap',
                      position: 'relative',
                      zIndex: 3,
                      backgroundColor: '#F8FAFC',
                      padding: '2px 4px',
                      borderRadius: 3
                    }}
                  >
                    {month.amount > 0 && month.amount.toLocaleString(
                      'en-IN',
                      {
                        useGrouping: false,
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 2
                      }
                    )}
                  </span>

                  <div
                    title={`${month.label}: SEK ${month.amount.toFixed(2)}`}
                    style={{
                      width: '70%',
                      height: `${barHeight}px`,
                      minHeight: month.amount > 0 ? 2 : 0,
                      backgroundColor: showAnnualAverage ? (month.amount > averageMonthlyConsumed ? '#DC6B6B' : '#3A9B75') : '#2878B5',
                      borderRadius: '4px 4px 0 0'
                    }}
                  />

                  <span
                    style={{
                      fontSize: 12,
                      marginTop: 8,
                      marginBottom: 12,
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {month.label}
                  </span>
                </div>
              )
            })}
          </div>

        )}
<div
  style={{
    display: 'flex',
    alignItems: 'center',
    gap: 18,
    marginTop: 12,
    fontSize: 13
  }}
>
  {showAnnualAverage && (
  <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
    <span
      style={{
        width: 12,
        height: 12,
        backgroundColor: '#3A9B75',
        borderRadius: 2
      }}
    />
    <span>Below Average</span>
  </div>

  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
    <span
      style={{
        width: 12,
        height: 12,
        backgroundColor: '#DC6B6B',
        borderRadius: 2
      }}
    />
    <span>Above Average</span>
  </div>
</div>
)}

  {showAnnualAverage && (
  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
    <span
      style={{
        width: 18,
        borderTop: '2px dashed #E67E22'
      }}
    />
    <span>Average Monthly Consumption</span>
  </div>
)}
      
</div>
        <p
          style={{
            textAlign: 'right',
            fontWeight: 'bold',
            marginTop: 12
          }}
        >
          Total: SEK{' '}
          {monthlyConsumedTotals
            .reduce((sum, month) => sum + month.amount, 0)
            .toLocaleString('en-IN', {
              useGrouping: false,
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
        </p>

 {showAnnualAverage && (
  <p
    style={{
      textAlign: 'right',
      fontWeight: 'bold',
      fontSize: 16,
      color: '#64748b',
      marginTop: 12
    }}
  >
    Average Monthly Consumption: SEK{' '}
    {averageMonthlyConsumed.toLocaleString('en-IN', {
      useGrouping: false,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}
  </p>
)}   
      
      </div>
          
      <div className="expense-table-scroll">
      {filteredExpenses.length === 0 ? (
        <p>No expenses found</p>
      ) : (
        <table border="1" cellPadding="8">
          <thead>
            <tr>
              <th>Vendor</th>
              <th>Year</th>
              <th>Quarter</th>
              <th>Project</th>
              <th>Purpose</th>
              <th>Currency</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Type</th>
              <th>Cost for Month</th>
              <th>Cost for Year</th>
              <th>Actions</th>
            </tr>
          </thead>

        <tbody>
            {filteredExpenses.map((e) => {
  const isEditing = inlineEdit?.id === e.id

  const textInput = (field, type = 'text') => (
    <input
      type={type}
      value={inlineEdit[field]}
      onChange={(event) => handleInlineChange(field, event.target.value)}
      style={{ width: '110px' }}
    />
  )

  const selectInput = (field, options) => (
    <select
      value={inlineEdit[field]}
      onChange={(event) => handleInlineChange(field, event.target.value)}
      style={{ width: '110px' }}
    >
      <option value="">Select</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )

  return (
    <tr key={e.id}>
      <td>{isEditing ? textInput('vendor_name') : e.vendor_name}</td>

      <td>
        {isEditing
          ? selectInput('year', ['2025', '2026', '2027'].map(v => ({ value: v, label: v })))
          : e.year}
      </td>

      <td>
        {isEditing
          ? selectInput('quarter', ['Q1', 'Q2', 'Q3', 'Q4'].map(v => ({ value: v, label: v })))
          : e.quarter}
      </td>

      <td>{isEditing ? textInput('project') : e.project}</td>
      <td>{isEditing ? textInput('purpose') : e.purpose}</td>

      <td>
        {isEditing
          ? selectInput('currency', [
              { value: 'INR', label: 'INR' },
              { value: 'USD', label: 'USD' },
              { value: 'EUR', label: 'EUR' },
              { value: 'SEK', label: 'SEK' }
            ])
          : e.currency}
      </td>

      <td>{isEditing ? textInput('amount', 'number') : e.amount}</td>
      <td>{isEditing ? textInput('date', 'date') : e.date}</td>

      <td>
        {isEditing
          ? selectInput('type', ['Consumed', 'Accrual', 'Reversal - Accrual', 'Reversal - Correction'].map(v => ({ value: v, label: v })))
          : e.type || '—'}
      </td>

      <td>
        {isEditing
          ? selectInput('costForMonth', allMonths.map(m => ({ value: m.value, label: m.label })))
          : allMonths.find(m => m.value === e.costForMonth)?.label || '—'}
      </td>

      <td>
        {isEditing
          ? selectInput('costForYear', ['2025', '2026', '2027'].map(v => ({ value: v, label: v })))
          : e.costForYear || '—'}
      </td>

      <td>
        {isEditing ? (
          <>
            <button onClick={handleInlineSave}>Save</button>
            <button
              onClick={() => setInlineEdit(null)}
              style={{ marginLeft: 5 }}
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button onClick={() => handleInlineEdit(e)}>Edit</button>
            <button
              onClick={() => handleDelete(e.id)}
              style={{ marginLeft: 5 }}
            >
              Delete
            </button>
          </>
        )}
      </td>
    </tr>
  )
})}
          </tbody>
        </table>
      )}
    </div>    
    </div>
 </div>
  )
}
