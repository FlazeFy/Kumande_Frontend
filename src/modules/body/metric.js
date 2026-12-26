import { getToday } from '../helpers/haid.js'

// Every body metric of the app. The status of a value is the last range that starts at or below it.
// "male" and "female" are only used where the limits differ. The rules in body_rule.json use the same key and status.
// Sources : CDC (BMI), ADA (glucose, HbA1c), Harvard Health and AHA (blood pressure), NCEP (cholesterol, triglycerides), WHO (hemoglobin),
// KDIGO (eGFR), NKF (potassium), IDF for Asian adults (waist). Uric acid, creatinine, and SGPT differ a little for each lab
const both = (ranges) => ({ male: ranges, female: ranges })

export const metric_groups = ['Heart', 'Blood sugar', 'Fat in the blood', 'Kidney and uric acid', 'Blood, liver, and body']

export const metrics = [
    { key: 'blood_pressure', name: 'Blood Pressure', unit: 'mmHg', group: 'Heart', normal: 'Normal up to 120/80 mmHg' },
    { key: 'heart_rate', name: 'Resting Heart Rate', unit: 'bpm', group: 'Heart', min: 20, max: 300, step: 1, gauge: [60, 100], normal: 'Normal 60 to 100 bpm',
        ranges: both([[0, 'Low'], [60, 'Normal'], [101, 'High']]) },
    { key: 'blood_glucose', name: 'Glucose', hint: 'fasting', unit: 'mg/dL', group: 'Blood sugar', min: 10, max: 1000, step: 1, gauge: [70, 126], normal: 'Normal 70 to 99 mg/dL',
        ranges: both([[0, 'Low'], [70, 'Normal'], [100, 'Prediabetes'], [126, 'Diabetes']]) },
    { key: 'blood_glucose_after_meal', name: 'Glucose After Meal', hint: '2 hours after', unit: 'mg/dL', group: 'Blood sugar', min: 10, max: 1000, step: 1, gauge: [70, 200], normal: 'Normal 70 to 139 mg/dL',
        ranges: both([[0, 'Low'], [70, 'Normal'], [140, 'Prediabetes'], [200, 'Diabetes']]) },
    { key: 'hba1c', name: 'HbA1c', unit: '%', group: 'Blood sugar', min: 2, max: 20, step: 0.1, gauge: [4, 6.5], normal: 'Normal below 5.7%',
        ranges: both([[0, 'Normal'], [5.7, 'Prediabetes'], [6.5, 'Diabetes']]) },
    { key: 'cholesterol', name: 'Cholesterol', hint: 'total', unit: 'mg/dL', group: 'Fat in the blood', min: 50, max: 1000, step: 1, gauge: [120, 240], normal: 'Normal 120 to 199 mg/dL',
        ranges: both([[0, 'Low'], [120, 'Normal'], [200, 'Pre-High'], [240, 'High']]) },
    { key: 'ldl', name: 'LDL', hint: 'bad cholesterol', unit: 'mg/dL', group: 'Fat in the blood', min: 10, max: 700, step: 1, gauge: [0, 190], normal: 'Normal below 130 mg/dL',
        ranges: both([[0, 'Normal'], [130, 'Pre-High'], [160, 'High'], [190, 'Very High']]) },
    { key: 'hdl', name: 'HDL', hint: 'good cholesterol', unit: 'mg/dL', group: 'Fat in the blood', min: 5, max: 200, step: 1, gauge: [0, 80], normal: { male: 'Normal from 40 mg/dL', female: 'Normal from 50 mg/dL' },
        ranges: { male: [[0, 'Low'], [40, 'Normal']], female: [[0, 'Low'], [50, 'Normal']] } },
    { key: 'triglyceride', name: 'Triglycerides', unit: 'mg/dL', group: 'Fat in the blood', min: 10, max: 5000, step: 1, gauge: [0, 500], normal: 'Normal below 150 mg/dL',
        ranges: both([[0, 'Normal'], [150, 'Pre-High'], [200, 'High'], [500, 'Very High']]) },
    { key: 'gout', name: 'Gout', hint: 'uric acid', unit: 'mg/dL', group: 'Kidney and uric acid', min: 0.5, max: 25, step: 0.1, gauge: { male: [2.5, 7], female: [1.5, 6] }, normal: { male: 'Normal 2.5 to 7 mg/dL', female: 'Normal 1.5 to 6 mg/dL' },
        ranges: { male: [[0, 'Low'], [2.5, 'Normal'], [7.01, 'High'], [9, 'Very High']], female: [[0, 'Low'], [1.5, 'Normal'], [6.01, 'High'], [9, 'Very High']] } },
    { key: 'creatinine', name: 'Creatinine', unit: 'mg/dL', group: 'Kidney and uric acid', min: 0.1, max: 30, step: 0.01, gauge: { male: [0.6, 1.2], female: [0.5, 1.1] }, normal: { male: 'Normal up to 1.2 mg/dL', female: 'Normal up to 1.1 mg/dL' },
        ranges: { male: [[0, 'Normal'], [1.21, 'High']], female: [[0, 'Normal'], [1.11, 'High']] } },
    { key: 'egfr', name: 'eGFR', hint: 'kidney function', unit: 'mL/min', group: 'Kidney and uric acid', min: 1, max: 200, step: 1, gauge: [0, 120], normal: 'Normal from 90 mL/min',
        ranges: both([[0, 'Very Low'], [30, 'Low'], [60, 'Slightly Low'], [90, 'Normal']]) },
    { key: 'potassium', name: 'Potassium', unit: 'mmol/L', group: 'Kidney and uric acid', min: 1, max: 10, step: 0.1, gauge: [3.5, 6], normal: 'Normal 3.5 to 5 mmol/L',
        ranges: both([[0, 'Low'], [3.5, 'Normal'], [5.01, 'High'], [6, 'Very High']]) },
    { key: 'hemoglobin', name: 'Hemoglobin', unit: 'g/dL', group: 'Blood, liver, and body', min: 2, max: 25, step: 0.1, gauge: { male: [8, 17.5], female: [8, 15.5] }, normal: { male: 'Normal 13 to 17.5 g/dL', female: 'Normal 12 to 15.5 g/dL' },
        ranges: { male: [[0, 'Very Low'], [8, 'Low'], [13, 'Normal'], [17.51, 'High']], female: [[0, 'Very Low'], [8, 'Low'], [12, 'Normal'], [15.51, 'High']] } },
    { key: 'sgpt', name: 'SGPT', hint: 'ALT, liver', unit: 'U/L', group: 'Blood, liver, and body', min: 1, max: 5000, step: 1, gauge: { male: [0, 50], female: [0, 35] }, normal: { male: 'Normal up to 50 U/L', female: 'Normal up to 35 U/L' },
        ranges: { male: [[0, 'Normal'], [51, 'High'], [150, 'Very High']], female: [[0, 'Normal'], [36, 'High'], [105, 'Very High']] } },
    { key: 'waist', name: 'Waist', unit: 'cm', group: 'Blood, liver, and body', min: 30, max: 250, step: 1, gauge: { male: [50, 90], female: [50, 80] }, normal: { male: 'Healthy below 90 cm', female: 'Healthy below 80 cm' },
        ranges: { male: [[0, 'Normal'], [90, 'High']], female: [[0, 'Normal'], [80, 'High']] } },
    // Counted by the API from the weight and height
    { key: 'bmi', name: 'BMI', unit: 'kg/m²', is_counted: true, gauge: [18.5, 35], normal: 'Healthy 18.5 to 24.9',
        ranges: both([[0, 'Underweight'], [18.5, 'Healthy Weight'], [25, 'Overweight'], [30, 'Obesity']]) }
]

// Only the ones the user can fill in
export const input_metrics = metrics.filter(dt => !dt.is_counted)

const systolic_ranges = [[0, 'Low'], [91, 'Normal'], [121, 'Pre-High'], [141, 'High'], [180, 'Very High']]
const diastolic_ranges = [[0, 'Low'], [61, 'Normal'], [81, 'Pre-High'], [91, 'High'], [120, 'Very High']]
const severity = ['good', 'warning', 'danger']

const getStatus = (ranges, value) => ranges.filter(([from]) => value >= from).pop()[1]
const getTone = (status) => 
    ['High', 'Very High', 'Very Low', 'Diabetes', 'Obesity'].includes(status) ? 'danger' :
    ['Normal', 'Healthy Weight'].includes(status) ? 'good' : 'warning'

const getPressure = (metric, value) => {
    const [systolic, diastolic] = String(value ?? '').split('/').map(Number)
    if(!(systolic > 0 && diastolic > 0)) return null

    const systolic_status = getStatus(systolic_ranges, systolic)
    const diastolic_status = getStatus(diastolic_ranges, diastolic)
    const levels = systolic_ranges.map(([, status]) => status)
    // The more severe of the two counts. "Low" is only a warning, so it doesn't hide a normal or high one
    const getRank = (status) => severity.indexOf(getTone(status)) * 10 + levels.indexOf(status)
    const status = getRank(diastolic_status) > getRank(systolic_status) ? diastolic_status : systolic_status

    return { metric, value: `${systolic}/${diastolic}`, text: `${systolic}/${diastolic} ${metric.unit}`, status, tone: getTone(status), normal: metric.normal, 
        systolic, systolic_status, diastolic, diastolic_status }
}

// { gout : { value, text, status, tone, tested_at, ... } }, without the metrics that are not filled in. Older data has a zero for those
export const getReadings = (item) => {
    // Without a gender the stricter limits are used
    const gender = item?.gender === 'male' ? 'male' : 'female'
    const pick = (val) => val?.[gender] ?? val
    const readings = {}

    metrics.forEach(metric => {
        const raw = item?.[metric.key]
        if(metric.key === 'blood_pressure'){
            const reading = getPressure(metric, raw)
            if(reading) readings[metric.key] = reading
            return
        }

        const value = Number(raw)
        if(!(value > 0)) return

        const status = getStatus(pick(metric.ranges), value)
        const [bottom, top] = pick(metric.gauge)
        readings[metric.key] = { metric, value, text: metric.unit === '%' ? `${value}%` : `${value} ${metric.unit}`, status, tone: getTone(status), 
            normal: pick(metric.normal), percentage: (value - bottom) / (top - bottom) * 100 }
    })

    // The numbers can come from different tests, so each one has its own date. The BMI comes from the calorie data
    Object.keys(readings).forEach(key => {
        readings[key].tested_at = (key === 'bmi' ? item.calorie_updated : item.tested_at?.[key]) ?? null
    })

    return readings
}

// Checks the form of a new test. Every metric is optional, but an empty test makes no sense
export const getTestData = (form, today = getToday()) => {
    const data = {}
    const errors = {}
    const getNumber = (key) => String(form[key] ?? '').trim() === '' ? null : Number(String(form[key]).replace(',', '.'))

    input_metrics.forEach(({ key, min, max, step }) => {
        if(key === 'blood_pressure'){
            const [systolic, diastolic] = [getNumber('systolic'), getNumber('diastolic')]
            if(systolic === null && diastolic === null) return
            if(systolic === null || diastolic === null) errors[key] = 'Fill in both numbers'
            else if(!(Number.isInteger(systolic) && Number.isInteger(diastolic) && systolic >= 50 && systolic <= 300 && diastolic >= 30 && diastolic <= 200)) errors[key] = 'Use numbers like 120 and 80'
            else if(systolic <= diastolic) errors[key] = 'The first number must be the higher one'
            else data[key] = `${systolic}/${diastolic}`
            return
        }

        const value = getNumber(key)
        if(value === null) return
        if(!(value >= min && value <= max)) errors[key] = `Use a number from ${min} to ${max}`
        else if(step === 1 && !Number.isInteger(value)) errors[key] = 'Use a whole number'
        else data[key] = value
    })

    const is_empty = !input_metrics.some(({ key }) => key in data || key in errors)
    // The haid phase is taken from this day, and a result is often typed in a few days later
    if(form.test_date){
        if(form.test_date > today) errors.test_date = "The date can't be in the future"
        else data.test_date = form.test_date
    } else {
        errors.test_date = 'Pick the day of the test'
    }

    return { data, errors, is_empty }
}
