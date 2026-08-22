import { useState } from 'react'

export const Temp = () => {
  const [textBox, setTextBox] = useState('')
  const [conversionType, setConversionType] = useState<'fahrenheit' | 'celsius' | ''>('')
  const [result, setResult] = useState('')

  const convert = () => {
    const temp = Number(textBox)

    if (Number.isNaN(temp)) {
      setResult('Please enter a valid number.')
      return
    }

    if (conversionType === 'fahrenheit') {
      const convertedTemp = (temp * 9) / 5 + 32
      setResult(`${convertedTemp}°F`)
      return
    }

    if (conversionType === 'celsius') {
      const convertedTemp = ((temp - 32) * 5) / 9
      setResult(`${convertedTemp}°C`)
      return
    }

    setResult('Please select a conversion type.')
  }

  return (
    <section className="temp-section">
      <input
        type="number"
        value={textBox}
        onChange={(event) => setTextBox(event.target.value)}
        placeholder="Enter temperature"
      />

      <div>
        <label>
          <input
            type="radio"
            name="conversion"
            checked={conversionType === 'fahrenheit'}
            onChange={() => setConversionType('fahrenheit')}
          />
          Convert to Fahrenheit
        </label>

        <label>
          <input
            type="radio"
            name="conversion"
            checked={conversionType === 'celsius'}
            onChange={() => setConversionType('celsius')}
          />
          Convert to Celsius
        </label>
      </div>

      <button type="button" onClick={convert}>
        Convert
      </button>

      <p>{result}</p>
    </section>
  )
}
