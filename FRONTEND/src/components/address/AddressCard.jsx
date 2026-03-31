import React from 'react';
import { motion } from 'framer-motion';
import { Home, Briefcase, MapPin, Check, MoreVertical } from 'lucide-react';

const AddressCard = ({ 
  address, 
  isSelected = false, 
  onClick, 
  onSetDefault, 
  onEdit, 
  onDelete, 
  showActions = false 
}) => {
  const getAddressIcon = (type) => {
    switch (type) {
      case 'home':
        return <Home size={16} className="text-eatsy-primary" />;
      case 'work':
        return <Briefcase size={16} className="text-eatsy-primary" />;
      default:
        return <MapPin size={16} className="text-eatsy-primary" />;
    }
  };

  return (
    <motion.div
      whileHover={{ scale: showActions ? 1 : 1.02 }}
      whileTap={{ scale: showActions ? 1 : 0.98 }}
      className={`p-4 border-2 rounded-xl transition-all ${
        isSelected
          ? 'border-eatsy-primary bg-eatsy-primary/5'
          : 'border-border hover:border-eatsy-primary/50'
      } ${onClick ? 'cursor-pointer focus:outline-none focus:ring-2 focus:ring-eatsy-primary focus:ring-offset-2' : ''}`}
      onClick={onClick}
      tabIndex={onClick ? 0 : -1}
      role={onClick ? 'button' : 'div'}
      onKeyDown={onClick ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      } : undefined}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Address Type and Label */}
          <div className="flex items-center gap-2 mb-2">
            {getAddressIcon(address.type)}
            <span className="font-medium text-sm">{address.label}</span>
            {address.isDefault && (
              <span className="px-2 py-1 bg-eatsy-primary text-white text-xs rounded-full">
                Default
              </span>
            )}
          </div>
          
          {/* Name */}
          <p className="text-sm text-foreground font-medium mb-1">{address.fullName}</p>
          
          {/* Address Lines */}
          <p className="text-sm text-muted-foreground">
            {address.addressLine1}
            {address.addressLine2 && `, ${address.addressLine2}`}
            {address.landmark && `, ${address.landmark}`}
          </p>
          
          {/* City, State, Pincode */}
          <p className="text-sm text-muted-foreground">
            {address.city}, {address.state} - {address.pincode}
          </p>
          
          {/* Phone Number */}
          <p className="text-sm text-muted-foreground mt-1">{address.phoneNumber}</p>
        </div>
        
        <div className="flex flex-col gap-2 items-end">
          {/* Selection Indicator */}
          {isSelected && onClick && (
            <div className="w-6 h-6 bg-eatsy-primary rounded-full flex items-center justify-center">
              <Check size={14} className="text-white" />
            </div>
          )}
          
          {/* Actions */}
          {showActions && (
            <div className="flex flex-col gap-1">
              {!address.isDefault && onSetDefault && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSetDefault(address._id);
                  }}
                  className="text-xs text-eatsy-primary hover:underline"
                >
                  Set Default
                </button>
              )}
              
              {onEdit && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(address);
                  }}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Edit
                </button>
              )}
              
              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(address._id);
                  }}
                  className="text-xs text-red-600 hover:underline"
                >
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default AddressCard;
