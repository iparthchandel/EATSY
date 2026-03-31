const DashboardCard = ({ icon, title, value, trend, footer }) => {
  let trendClass = '';
  if (trend > 0) {
    trendClass = 'text-green-500';
  } else if (trend < 0) {
    trendClass = 'text-red-500';
  }
  
  return (
    <div className="glass p-6 rounded-lg">
      <div className="flex items-start justify-between mb-4">
        <div 
          className={`p-3 rounded-md ${
            title === 'Total Orders' 
              ? 'bg-blue-500/10 text-blue-500' 
              : title === 'Revenue' 
                ? 'bg-green-500/10 text-green-500' 
                : title === 'Customers' 
                  ? 'bg-purple-500/10 text-purple-500'
                  : 'bg-orange-500/10 text-orange-500'
          }`}
        >
          {icon}
        </div>
        
        {trend !== undefined && (
          <div className={`flex items-center ${trendClass}`}>
            <span className="text-xs font-medium">{trend > 0 ? '+' : ''}{trend}%</span>
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
      
      {footer && (
        <div className="mt-4 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground">{footer}</p>
        </div>
      )}
    </div>
  );
};

export default DashboardCard;
