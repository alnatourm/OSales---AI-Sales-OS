import React from 'react';
function App() {
  const showAddModal = true;
  return (
    <div>
      {showAddModal && (
        <div className="fixed">
          <div>
            <div>
              <h3>Add New Customer</h3>
              <button><span /></button>
            </div>
            <form>
              <div>
                <label>Name</label>
                <input />
              </div>
              <div>
                <button>Cancel</button>
                <button>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
