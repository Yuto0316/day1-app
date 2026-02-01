import { useState, useCallback, useMemo } from 'react'

const DISPLAY_MAX_LENGTH = 9
const MAX_FONT_SIZE = 96
const MIN_FONT_SIZE = 48

function formatDisplay(value) {
  if (value === '' || value === null) return '0'
  if (typeof value === 'string') return value
  const num = value
  if (Number.isNaN(num)) return '0'
  if (!Number.isFinite(num)) return 'Error'
  const str = Number.isInteger(num) ? String(num) : String(num)
  if (str.length > DISPLAY_MAX_LENGTH) return num.toExponential(2)
  return str
}

function calculate(a, op, b) {
  const x = parseFloat(a)
  const y = parseFloat(b)
  if (Number.isNaN(x) || Number.isNaN(y)) return null
  switch (op) {
    case '+': return x + y
    case '−': return x - y
    case '×': return x * y
    case '÷': return y === 0 ? null : x / y
    default: return null
  }
}

export default function Calculator() {
  const [display, setDisplay] = useState('0')
  const [previousValue, setPreviousValue] = useState(null)
  const [operator, setOperator] = useState(null)
  const [isNewNumber, setIsNewNumber] = useState(true)
  const [hasDecimal, setHasDecimal] = useState(false)

  const showAC = useMemo(() => {
    return display === '0' && !previousValue && !operator
  }, [display, previousValue, operator])

  const displayFontSize = useMemo(() => {
    const str = formatDisplay(display)
    const len = str.replace(/\./, '').length
    if (len <= 6) return MAX_FONT_SIZE
    if (len <= 8) return Math.max(MIN_FONT_SIZE, MAX_FONT_SIZE - (len - 6) * 12)
    return Math.max(32, MIN_FONT_SIZE - (len - 8) * 8)
  }, [display])

  const inputNumber = useCallback((digit) => {
    if (isNewNumber) {
      setIsNewNumber(false)
      setHasDecimal(false)
    }
    setDisplay((prev) => {
      if (isNewNumber) return digit === '0' ? '0' : digit
      if (prev === '0' && digit !== '.') return digit
      if (prev.length >= DISPLAY_MAX_LENGTH) return prev
      return prev + digit
    })
  }, [isNewNumber])

  const inputDecimal = useCallback(() => {
    if (hasDecimal) return
    setDisplay((prev) => {
      if (isNewNumber) {
        setIsNewNumber(false)
        setHasDecimal(true)
        return '0.'
      }
      return prev + '.'
    })
    setHasDecimal(true)
  }, [hasDecimal, isNewNumber])

  const clear = useCallback(() => {
    if (showAC) {
      setDisplay('0')
      setPreviousValue(null)
      setOperator(null)
      setIsNewNumber(true)
      setHasDecimal(false)
    } else {
      setDisplay('0')
      setIsNewNumber(true)
      setHasDecimal(false)
    }
  }, [showAC])

  const toggleSign = useCallback(() => {
    setDisplay((prev) => {
      if (prev === '0') return prev
      const num = parseFloat(prev)
      return String(-num)
    })
  }, [])

  const percent = useCallback(() => {
    setDisplay((prev) => {
      const num = parseFloat(prev)
      return String(num / 100)
    })
  }, [])

  const setOp = useCallback((op) => {
    const current = parseFloat(display)
    if (previousValue !== null && operator && !isNewNumber) {
      const result = calculate(previousValue, operator, current)
      if (result !== null) {
        const formatted = formatDisplay(result)
        setDisplay(formatted)
        setPreviousValue(parseFloat(formatted))
      } else {
        setDisplay('Error')
        setPreviousValue(null)
      }
    } else {
      setPreviousValue(current)
    }
    setOperator(op)
    setIsNewNumber(true)
    setHasDecimal(false)
  }, [display, previousValue, operator, isNewNumber])

  const equals = useCallback(() => {
    if (operator === null || previousValue === null) return
    const current = isNewNumber ? previousValue : parseFloat(display)
    const result = calculate(previousValue, operator, current)
    if (result !== null) {
      setDisplay(formatDisplay(result))
      setPreviousValue(result)
      setOperator(null)
      setIsNewNumber(true)
      setHasDecimal(false)
    } else {
      setDisplay('Error')
      setPreviousValue(null)
      setOperator(null)
      setIsNewNumber(true)
    }
  }, [display, previousValue, operator, isNewNumber])

  const buttons = [
    { id: 'ac', label: showAC ? 'AC' : 'C', type: 'special', action: clear },
    { id: 'sign', label: '+/−', type: 'special', action: toggleSign },
    { id: 'percent', label: '%', type: 'special', action: percent },
    { id: 'divide', label: '÷', type: 'operator', action: () => setOp('÷') },
    { id: '7', label: '7', type: 'number', action: () => inputNumber('7') },
    { id: '8', label: '8', type: 'number', action: () => inputNumber('8') },
    { id: '9', label: '9', type: 'number', action: () => inputNumber('9') },
    { id: 'multiply', label: '×', type: 'operator', action: () => setOp('×') },
    { id: '4', label: '4', type: 'number', action: () => inputNumber('4') },
    { id: '5', label: '5', type: 'number', action: () => inputNumber('5') },
    { id: '6', label: '6', type: 'number', action: () => inputNumber('6') },
    { id: 'subtract', label: '−', type: 'operator', action: () => setOp('−') },
    { id: '1', label: '1', type: 'number', action: () => inputNumber('1') },
    { id: '2', label: '2', type: 'number', action: () => inputNumber('2') },
    { id: '3', label: '3', type: 'number', action: () => inputNumber('3') },
    { id: 'add', label: '+', type: 'operator', action: () => setOp('+') },
    { id: '0', label: '0', type: 'number', span: 2, action: () => inputNumber('0') },
    { id: 'decimal', label: '.', type: 'number', action: inputDecimal },
    { id: 'equals', label: '=', type: 'operator', action: equals },
  ]

  const BUTTON_SIZE = 72

  return (
    <div className="min-h-screen bg-[#c5e1c5] flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-[324px]">
        <div
          className="text-black text-right pr-1 mb-2 overflow-hidden"
          style={{ minHeight: `${MAX_FONT_SIZE}px`, fontSize: `${displayFontSize}px`, fontWeight: 300 }}
        >
          {formatDisplay(display)}
        </div>

        <div
          className="grid gap-3"
          style={{
            gridTemplateColumns: `repeat(4, ${BUTTON_SIZE}px)`,
            gridTemplateRows: `repeat(5, ${BUTTON_SIZE}px)`,
          }}
        >
          {buttons.map((btn) => {
            const selected = btn.type === 'operator' && btn.id !== 'equals' && operator !== null && (
              (btn.id === 'divide' && operator === '÷') ||
              (btn.id === 'multiply' && operator === '×') ||
              (btn.id === 'subtract' && operator === '−') ||
              (btn.id === 'add' && operator === '+')
            )

            let bg = '#f5e6a3'
            let textColor = 'text-white'
            if (btn.type === 'special') {
              bg = '#FFEB3B'
              textColor = 'text-black'
            } else if (btn.type === 'operator') {
              bg = selected ? 'white' : '#FF9F0A'
              textColor = selected ? 'text-[#FF9F0A]' : 'text-white'
            }

            return (
              <button
                key={btn.id}
                type="button"
                onClick={btn.action}
                className={`
                  rounded-full flex items-center justify-center
                  active:opacity-80 transition-opacity select-none
                  ${btn.span === 2 ? 'col-span-2' : ''}
                  ${textColor}
                `}
                style={{
                  backgroundColor: bg,
                  fontSize: btn.label === '0' ? '28px' : '32px',
                  fontWeight: 300,
                  height: `${BUTTON_SIZE}px`,
                }}
              >
                {btn.label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
