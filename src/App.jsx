import { useState } from 'react'
import './App.css'
import Navbar from './components/Navbar/Navbar.jsx'
import CustomersTable from './pages/CustomerTable/CustomerTable.jsx'


function App() {
  const [count, setCount] = useState(0)

  return (
      
    <>
      <Navbar>
        <CustomersTable />
      </Navbar>
    </>
  )
}

export default App