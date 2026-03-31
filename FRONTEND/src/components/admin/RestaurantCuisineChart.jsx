import React from 'react';
import Chart from 'react-apexcharts';

const RestaurantCuisineChart = ({ data }) => {
  // Calculate total items
  const totalItems = data.reduce((sum, item) => sum + item.value, 0);
  
  // Extract series data for the chart
  const seriesData = data.map(item => item.value);
  
  const options = {
    chart: {
      type: 'donut',
      background: 'transparent'
    },
    labels: data.map(item => item.name),
    colors: ['#26C281', '#3498DB', '#F39C12', '#E74C3C', '#9B59B6'],
    legend: {
      position: 'bottom',
      formatter: function(seriesName, opts) {
        // Show count in legend
        return [seriesName, ": ", opts.w.globals.series[opts.seriesIndex]].join('')
      }
    },
    dataLabels: {
      enabled: false
    },
    plotOptions: {
      pie: {
        donut: {
          size: '60%',
          labels: {
            show: true,
            name: {
              show: true,
              fontSize: '16px'
            },
            value: {
              show: true,
              fontSize: '20px',
              formatter: function(val) {
                return val;
              }
            },
            total: {
              show: true,
              label: 'Total',
              formatter: function() {
                return totalItems;
              }
            }
          }
        }
      }
    },
    tooltip: {
      enabled: true,
      y: {
        formatter: function(value) {
          return value;
        },
        title: {
          formatter: function(seriesName) {
            return seriesName;
          }
        }
      }
    }
  };

  return (
    <div>
      {data.length > 0 ? (
        <Chart 
          options={options}
          series={seriesData}
          type="donut"
          height={350}
        />
      ) : (
        <div className="flex justify-center items-center h-64">
          <p className="text-gray-500">No data available</p>
        </div>
      )}
    </div>
  );
};

export default RestaurantCuisineChart;
