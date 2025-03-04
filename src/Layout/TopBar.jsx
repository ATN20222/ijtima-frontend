import React, { useEffect, useState } from 'react';
import Logo from '../Assets/Images/Logo.png';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell } from '@fortawesome/free-regular-svg-icons';
import { faBars } from '@fortawesome/free-solid-svg-icons';
function TobBar({OpenSideBar}) {
    const [name , setName] = useState('');
    useEffect(()=>{
        setName(localStorage.getItem('Name'));
    },[name]);
    return (
        <nav className="navbar navbar-expand-lg TopNavBar">
            <div className="container-fluid">
                <FontAwesomeIcon icon={faBars} className='TobBarIcon TopBarMenu' onClick={OpenSideBar}/>
                <span className="navbar-brand">
                    <img src={Logo} width="150px" alt="" />
                </span>
                <div className="d-flex align-items-center">
                    {/* <span className='text-white CurrentUser'> */}
                        {/* <i className="fas fa-user-circle fa-lg me-2 CurrentUserIcon" data-username={name}></i> */}
                        {/* <span className='CurrentUserName'>{name}</span> */}
                    {/* </span> */}
                    <FontAwesomeIcon icon={faBell} className='TobBarIcon'/>
                </div>

                
            </div>  
            

        </nav>
    );
}

export default TobBar;
