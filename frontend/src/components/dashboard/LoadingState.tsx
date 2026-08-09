const LoadingState = () => {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-4 bg-gray-100 dark:bg-[#1E1F26] rounded w-3/4" />
      <div className="h-4 bg-gray-100 dark:bg-[#1E1F26] rounded w-1/2" />
      <div className="h-4 bg-gray-100 dark:bg-[#1E1F26] rounded w-5/6" />
      <div className="h-4 bg-gray-100 dark:bg-[#1E1F26] rounded w-2/3" />
    </div>
  );
};

export default LoadingState;
