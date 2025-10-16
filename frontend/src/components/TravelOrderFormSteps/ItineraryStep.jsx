
export default function ItineraryStep({
  itineraryList,
  handleItineraryChange,
  handleItineraryDateChange,
  addItinerary,
  removeItinerary,
  addItineraryEntry,
  removeItineraryEntry,
  transportationList,
  travelFromDate
}) {
  return (
    <div className="space-y-6">
      {itineraryList.map((itinerary, itineraryIndex) => (
        <div key={itineraryIndex} className="mb-6 border p-6 rounded-lg bg-gray-50">
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-medium text-sm">Itinerary #{itineraryIndex + 1}</h4>
            <div className="flex space-x-2">
              <button
                onClick={() => addItineraryEntry(itineraryIndex)}
                type="button"
                className="text-blue-800 text-sm hover:bg-blue-700 px-2 py-1 rounded border border-blue-800"
                title="Add entry to this itinerary"
              >
                + Add 
              </button>
              {itineraryList.length > 1 && (
                <button
                  onClick={() => removeItinerary(itineraryIndex)}
                  type="button"
                  className="text-red-500 text-sm hover:bg-red-50 px-2 py-1 rounded"
                >
                  Remove Itinerary
                </button>
              )}
            </div>
          </div>
          
          {/* Multiple entries per itinerary */}
          {itinerary.entries?.map((entry, entryIndex) => (
            <div key={entryIndex} className="mb-4 p-4 bg-white rounded border">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-gray-600">Entry #{entryIndex + 1}</span>
                {itinerary.entries.length > 1 && (
                  <button
                    onClick={() => removeItineraryEntry(itineraryIndex, entryIndex)}
                    type="button"
                    className="text-red-500 text-xs hover:bg-red-50 px-2 py-1 rounded"
                  >
                    Remove Entry
                  </button>
                )}
              </div>
              
              {/* All fields in a single horizontal line */}
              <div className="grid grid-cols-9 gap-1">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1 whitespace-nowrap">Date<span className="text-red-500 ml-1">*</span></label>
                  <input
                    type="date"
                    name="itinerary_date"
                    value={entry.itinerary_date}
                    onChange={(e) => handleItineraryChange(itineraryIndex, entryIndex, e)}
                    min={travelFromDate}
                    className="w-full px-1 py-2 text-xs border border-gray-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1 whitespace-nowrap">Destination<span className="text-red-500 ml-1">*</span></label>
                  <input
                    type="text"
                    name="destination"
                    value={entry.destination || ''}
                    onChange={(e) => handleItineraryChange(itineraryIndex, entryIndex, e)}
                    placeholder="Enter destination"
                    className="w-full px-1 py-2 text-xs border border-gray-300 rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1 whitespace-nowrap">Departure<span className="text-red-500 ml-1">*</span></label>
                  <input
                    type="time"
                    name="departure_time"
                    value={entry.departure_time}
                    onChange={(e) => handleItineraryChange(itineraryIndex, entryIndex, e)}
                    className="w-full px-1 py-2 text-xs border border-gray-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1 whitespace-nowrap">Arrival<span className="text-red-500 ml-1">*</span></label>
                  <input
                    type="time"
                    name="arrival_time"
                    value={entry.arrival_time}
                    onChange={(e) => handleItineraryChange(itineraryIndex, entryIndex, e)}
                    className="w-full px-1 py-2 text-xs border border-gray-300 rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1 whitespace-nowrap">Transport<span className="text-red-500 ml-1">*</span></label>
                  <select
                    name="transportation"
                    value={entry.transportation || ''}
                    onChange={(e) => handleItineraryChange(itineraryIndex, entryIndex, e)}
                    className="w-full px-1 py-2 text-xs border border-gray-300 rounded"
                    required
                  >
                    <option value="">-- Select --</option>
                    {transportationList.map((transportation) => (
                      <option key={transportation.id} value={transportation.id}>
                        {transportation.means_of_transportation}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1 whitespace-nowrap">Transpo Allowance<span className="text-red-500 ml-1">*</span></label>
                  <input
                    type="number"
                    name="transportation_allowance"
                    value={entry.transportation_allowance}
                    onChange={(e) => handleItineraryChange(itineraryIndex, entryIndex, e)}
                    className="w-full px-1 py-2 text-xs border border-gray-300 rounded"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1 whitespace-nowrap">Per Diem<span className="text-red-500 ml-1">*</span></label>
                  <input
                    type="number"
                    name="per_diem"
                    value={entry.per_diem}
                    onChange={(e) => handleItineraryChange(itineraryIndex, entryIndex, e)}
                    className="w-full px-1 py-2 text-xs border border-gray-300 rounded"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1 whitespace-nowrap">Other</label>
                  <input
                    type="number"
                    name="other_expense"
                    value={entry.other_expense}
                    onChange={(e) => handleItineraryChange(itineraryIndex, entryIndex, e)}
                    className="w-full px-1 py-2 text-xs border border-gray-300 rounded"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1 whitespace-nowrap">Total<span className="text-red-500 ml-1">*</span></label>
                  <input
                    type="number"
                    name="total_amount"
                    value={entry.total_amount}
                    readOnly
                    className="w-full px-1 py-2 text-xs border border-gray-300 rounded bg-gray-100"
                    step="0.01"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      ))}
      <button
        onClick={addItinerary}
        type="button"
        className="text-blue-600 text-sm mt-2"
      >
        + Add Itinerary
      </button>
    </div>
  );
}