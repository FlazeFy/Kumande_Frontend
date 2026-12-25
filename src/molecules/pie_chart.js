import React from 'react';
import Chart from 'react-apexcharts';
import ComponentLimit from '../organisms/filter_limit';

// Order checked for color blind readers, keep it
const colors = ['#00A7EA', '#F87469', '#3366FF', '#2EC193', '#F48C0D']

export default function ComponentPieChart({items, filter_name}){
    //Initial variable
    var chart = [];

    //Converter
    const data = Object.values(items);

    function getSeries(val){
        let catSeries = [];
        val.forEach(e => { 
            catSeries.push(parseInt(e.total));
        });
        return catSeries;
    }

    function getCategory(val){
        let catData = [];
        val.forEach(e => { 
            catData.push(e.context);
        });
        return catData;
    }

    chart = {
        series: getSeries(data),
        options: {
            labels: getCategory(data),
            colors: colors,
            chart: {
                fontFamily: 'Poppins, sans-serif'
            },
            stroke: {
                width: 2,
                colors: ['var(--whiteColor)']
            },
            dataLabels: {
                enabled: false
            },
            plotOptions: {
                pie: {
                    expandOnClick: false,
                    donut: {
                        size: '62%',
                        labels: {
                            show: true,
                            name: { color: 'var(--darkColor)' },
                            value: { color: 'var(--blackColor)', fontSize: '24px', fontWeight: 600 },
                            total: { show: true, label: 'Total', color: 'var(--darkColor)' }
                        }
                    }
                }
            },
            legend: {
                show: false
            }
        }
    };

    return (
        <div className='mt-3'>
            <div>
                {
                    filter_name ? 
                        <ComponentLimit ctx={filter_name} type={"pie"}/>
                    :
                        <></>
                }
                <Chart
                    options={chart.options}
                    series={chart.series}
                    type="donut"
                />
                <ul className='chart-legend'>
                    {
                        data.map((dt, idx) => (
                            <li key={dt.context}>
                                <i style={{background: colors[idx % colors.length]}}/>
                                <span>{dt.context}</span>
                                <b>{dt.total}</b>
                            </li>
                        ))
                    }
                </ul>
            </div>
        </div>
    );
}