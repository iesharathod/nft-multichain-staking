import React from 'react';
import Navbar from "../components/NavBar"

interface BasicAuthProps {
  // Define the shape of props that WrappedComponent will receive, if needed
  [key: string]: any;
}

export const basicAuth = <P extends BasicAuthProps>(WrappedComponent: React.ComponentType<P>) => {
  // eslint-disable-next-line react/display-name
  return (props: P) => {
    if (typeof window !== "undefined") {
      return (
        <>
       <Navbar />
          <WrappedComponent {...props} />
        </>
      );
    }

    return null;
  };
};
