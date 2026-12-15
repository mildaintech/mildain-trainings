export default function CourseDetailLoading() {
  return (
    <div className="w-full bg-white min-h-screen flex flex-col animate-pulse">
      <div className="w-full bg-gradient-to-r from-[#ebf7f3] to-white py-12 lg:py-16 border-b border-border">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="h-4 w-48 bg-muted rounded"></div>
              <div className="h-10 w-4/5 bg-muted rounded"></div>
              <div className="h-10 w-3/5 bg-muted rounded"></div>
              <div className="space-y-2 pt-2">
                <div className="h-4 w-full bg-muted rounded"></div>
                <div className="h-4 w-5/6 bg-muted rounded"></div>
              </div>
              <div className="flex gap-4 pt-4">
                <div className="h-12 w-40 bg-muted rounded-md"></div>
                <div className="h-12 w-40 bg-muted rounded-md"></div>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="w-full h-64 sm:h-80 bg-muted rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-12 xl:px-16 py-12">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className="w-full lg:w-[65%] xl:w-[70%] space-y-8">
            <div className="bg-card border border-border rounded-xl p-6 space-y-4">
              <div className="h-7 w-56 bg-muted rounded"></div>
              <div className="h-4 w-full bg-muted rounded"></div>
              <div className="h-4 w-11/12 bg-muted rounded"></div>
              <div className="h-4 w-4/5 bg-muted rounded"></div>
            </div>
            <div className="bg-card border border-border rounded-xl p-6 space-y-4">
              <div className="h-7 w-64 bg-muted rounded"></div>
              <div className="h-14 w-full bg-muted rounded-lg"></div>
              <div className="h-14 w-full bg-muted rounded-lg"></div>
              <div className="h-14 w-full bg-muted rounded-lg"></div>
            </div>
          </div>
          <div className="w-full lg:w-[35%] xl:w-[30%]">
            <div className="bg-card border border-border rounded-xl p-6 space-y-4">
              <div className="h-6 w-48 bg-muted rounded"></div>
              <div className="h-11 w-full bg-muted rounded"></div>
              <div className="h-11 w-full bg-muted rounded"></div>
              <div className="h-11 w-full bg-muted rounded"></div>
              <div className="h-12 w-full bg-muted rounded-md"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}