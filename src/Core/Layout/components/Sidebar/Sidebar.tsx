import { Drawer, Theme, useMediaQuery } from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import { get } from 'lodash';
import { ReduxState, setSidebarVisibility, useLocale } from 'ra-core';
import React, { ReactElement } from 'react';
import { SidebarProps } from 'react-admin';
import { useDispatch, useSelector } from 'react-redux';

const useStyles = makeStyles(
  (theme) => ({
    root: {
      height: '100vh',
    },
    docked: {},
    paper: {},
    paperAnchorLeft: {},
    paperAnchorRight: {},
    paperAnchorTop: {},
    paperAnchorBottom: {},
    paperAnchorDockedLeft: {},
    paperAnchorDockedTop: {},
    paperAnchorDockedRight: {},
    paperAnchorDockedBottom: {},
    modal: {},
    fixed: {
      position: 'fixed',
      height: '100vh',
      overflowX: 'hidden',
      // hide scrollbar
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      '&::-webkit-scrollbar': {
        display: 'none',
      },
    },
    drawerPaper: {
      position: 'relative',
      width: (props: { open?: boolean }) =>
        props.open ? get(theme, 'sidebar.width', 280) : get(theme, 'sidebar.closedWidth', 50),
      transition: theme.transitions.create('width', {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
      }),
      backgroundColor: 'transparent',
      borderRight: 'none',
      [theme.breakpoints.only('xs')]: {
        marginTop: 0,
        height: '100vh',
        position: 'inherit',
        backgroundColor: theme.palette.background.default,
      },
      [theme.breakpoints.up('md')]: {
        border: 'none',
      },
      zIndex: 'inherit',
    },
  }),
  { name: 'RaSidebar' },
);

const Sidebar = (props: SidebarProps): ReactElement => {
  const { children, closedSize, size, classes: classesOverride, ...rest } = props;
  const dispatch = useDispatch();
  const isXSmall = useMediaQuery<Theme>((theme) => theme.breakpoints.down('xs'));
  const isSmall = useMediaQuery<Theme>((theme) => theme.breakpoints.down('sm'));
  const open = useSelector<ReduxState, boolean>((state) => state.admin.ui.sidebarOpen);
  useLocale(); // force redraw on locale change
  const toggleSidebar = () => dispatch(setSidebarVisibility(!open));
  const { drawerPaper, fixed, ...classes } = useStyles({
    ...props,
    open,
  });

  return isXSmall ? (
    <Drawer
      variant="temporary"
      open={open}
      PaperProps={{
        className: drawerPaper,
      }}
      onClose={toggleSidebar}
      classes={classes}
      {...rest}
    >
      {children}
    </Drawer>
  ) : isSmall ? (
    <Drawer
      variant="permanent"
      open={open}
      PaperProps={{
        className: drawerPaper,
      }}
      onClose={toggleSidebar}
      classes={classes}
      {...rest}
    >
      <div className={fixed}>{children}</div>
    </Drawer>
  ) : (
    <Drawer
      variant="permanent"
      open={open}
      PaperProps={{
        className: drawerPaper,
      }}
      onClose={toggleSidebar}
      classes={classes}
      {...rest}
    >
      <div className={fixed}>{children}</div>
    </Drawer>
  );
};

export default Sidebar;
