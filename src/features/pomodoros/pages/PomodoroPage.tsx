export default function PomodoroPage() {
  return (
    <main>
      <section>
        <div className="app-container flex flex-col gap-8">

          <div className="flex flex-col gap-4">
            <h2 className="font-press-start">Your Pomodoros - 0</h2>

            <div className="relative flex items-center">
              <i className="fa-solid fa-magnifying-glass absolute ml-3 text-sm text-gray-500 select-none"></i>
              <input
                type="search"
                placeholder="Search Pomodoro..."
                className="w-full md:w-[50%] pl-9 pr-2 py-1 bg-[#E3E9F2] rounded-lg font-shantell"
                id="search-input"
              />
            </div>
          </div>

          {/* Pomodoro Cards */}

        </div>
      </section>
    </main>
  );
}
