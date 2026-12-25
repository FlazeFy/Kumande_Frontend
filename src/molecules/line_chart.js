import React from 'react'
import Chart from 'react-apexcharts'
import ComponentBreakLine from '../atoms/breakline';
import ComponentLimit from '../organisms/filter_limit'
import { getLocal } from '../modules/storages/local';

export default function ComponentLineChart({items, filter_name}) {
    //Initial variable
    var chart = [];

    //Converter
    const data = Object.values(items);

    function getSeries(val){
        let catSeries = [];
        val.forEach(e => { 
            catSeries.push({
                x: e.context,
                y: parseInt(e.total)
            });
        });
        return catSeries;
    }

    const keyType = getLocal("stats_type_sess")

    chart = {
        series: [{
            data: getSeries(data),
            name: keyType
        }],
        options: {
            chart: {
                height: 350,
                type: 'line',
                fontFamily: 'Poppins, sans-serif',
                toolbar: {
                    show: false
                },
                zoom: {
                    enabled: false
                }
            },
            colors: ['#00A7EA'],
            dataLabels: {
                enabled: false
            },
            stroke: {
                curve: 'straight',
                width: 2
            },
            markers: {
                size: 4,
                strokeWidth: 2
            },
            grid: {
                borderColor: 'var(--lineColor)'
            },
            xaxis: {
                axisTicks: {
                    show: false
                }
            },
            yaxis: {
                labels: {
                    formatter: (val) => Math.round(val).toLocaleString()
                }
            },
        },
    };

    return (
        <div className='mt-3'>
            <div>
                {
                    filter_name ? 
                        <>
                            <ComponentLimit ctx={filter_name} type={"bar"}/>
                            <ComponentBreakLine length={2}/>
                        </>
                    :
                        <></>
                }
                <Chart
                    options={chart.options}
                    series={chart.series}
                    type="line"
                    height="380"
                />
            </div>
        </div>
    );
}
  