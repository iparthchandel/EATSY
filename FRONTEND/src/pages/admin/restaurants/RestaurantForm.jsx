// Rest of the file remains the same, but make sure that the _id field is being properly saved/used
// Add a console log to check the restaurant data structure when the form loads
  
  useEffect(() => {
    if (initialData) {
      console.log('Restaurant data structure:', initialData);
    }
  }, [initialData]);
  
  // Then in your formik submit handler, ensure you're using the correct _id field
  onSubmit: async (values) => {
    try {
      if (initialData?._id) {
        await api.put(`/restaurants/${initialData._id}`, values);
        toast.success('Restaurant updated successfully');
      } else {
        await api.post('/restaurants', values);
        toast.success('Restaurant created successfully');
      }
      navigate('/admin/restaurants');
    } catch (error) {
      console.error('Error saving restaurant:', error);
      toast.error('Failed to save restaurant');
    }
  },
