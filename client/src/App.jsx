import RegistrationForm from './components/RegistrationForm.jsx'
import UserList from './components/UserList.jsx'

import './App.css'


export default function App() {
  return (
    <>
    <div className="header"><strong>Excelsior</strong> User Registration</div>
    <div className="container">
      <div className='grid'>
        <RegistrationForm onCreate={() => {/*list-auto-refresh*/}} />
        <UserList />
      </div>  
    </div>
    </>
  );
}
