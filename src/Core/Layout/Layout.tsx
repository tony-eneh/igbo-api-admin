import { ThemeOptions } from '@material-ui/core';
import { createStyles, withStyles } from '@material-ui/core/styles';
import { ThemeProvider } from '@material-ui/styles';
import classnames from 'classnames';
import compose from 'lodash/flowRight';
import { CoreLayoutProps } from 'ra-core';
import React, {
  Component,
  ComponentType,
  ErrorInfo,
  HtmlHTMLAttributes,
  ReactElement,
  createElement,
  useEffect,
  useRef,
  useState,
} from 'react';
import { SkipNavigationButton, createMuiTheme, defaultTheme } from 'react-admin';
import { connect } from 'react-redux';
import { RouteComponentProps, withRouter } from 'react-router-dom';
import Menu from 'src/App/Menu';
import DefaultError from 'src/Core/Error';
import Sidebar from 'src/Core/Layout/components/Sidebar';
import Toast from 'src/Core/Layout/components/Toast';
import AppBar from './components/AppBar';

const styles = (theme) =>
  createStyles({
    root: {
      display: 'flex',
      flexDirection: 'column',
      zIndex: 1,
      minHeight: '100vh',
      backgroundColor: theme.palette.background.default,
      position: 'relative',
      minWidth: 'fit-content',
      width: '100%',
      color: theme.palette.getContrastText(theme.palette.background.default),
    },
    appFrame: {
      display: 'flex',
      flexDirection: 'column',
      flexGrow: 1,
      [theme.breakpoints.up('xs')]: {
        marginTop: theme.spacing(6),
      },
      [theme.breakpoints.down('xs')]: {
        marginTop: theme.spacing(7),
      },
    },
    contentWithSidebar: {
      display: 'flex',
      flexGrow: 1,
    },
    content: {
      backgroundColor: theme.palette.background.default,
      zIndex: 2,
      display: 'flex',
      flexDirection: 'column',
      flexGrow: 1,
      flexBasis: 0,
      padding: theme.spacing(3),
      paddingTop: theme.spacing(1),
      paddingLeft: 0,
      [theme.breakpoints.up('xs')]: {
        paddingLeft: 5,
      },
      [theme.breakpoints.down('sm')]: {
        padding: 0,
      },
    },
  });

class LayoutWithoutTheme extends Component<LayoutWithoutThemeProps, LayoutState> {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
    /**
     * Reset the error state upon navigation
     *
     * @see https://stackoverflow.com/questions/48121750/browser-navigation-broken-by-use-of-react-error-boundaries
     */
    props.history.listen(() => {
      const { hasError } = this.state;
      if (hasError) {
        this.setState({ hasError: false });
      }
    });
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ hasError: true, error, errorInfo });
  }

  render() {
    const {
      appBar = AppBar,
      children,
      classes,
      className,
      error: ErrorComponent = DefaultError,
      dashboard,
      logout,
      menu = Menu,
      notification = Toast,
      open,
      sidebar = Sidebar,
      title,
      // sanitize react-router props
      match,
      location,
      history,
      staticContext,
      ...props
    } = this.props;
    const { hasError, error, errorInfo } = this.state;
    return (
      <>
        <div className={classnames('layout', classes.root, className)} {...props}>
          <SkipNavigationButton />
          <div className={classes.appFrame}>
            <main className={classes.contentWithSidebar}>
              {createElement(sidebar, {
                children: createElement(menu, {
                  logout,
                  hasDashboard: !!dashboard,
                }),
              })}
              <div id="main-content" className={classes.content}>
                {createElement(appBar, { title, open, logout })}
                <div id="main-content-wrapper" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  {hasError ? <ErrorComponent error={error} errorInfo={errorInfo} title={title} /> : children}
                </div>
              </div>
            </main>
          </div>
        </div>
        {createElement(notification)}
      </>
    );
  }
}

export interface LayoutProps extends CoreLayoutProps, Omit<HtmlHTMLAttributes<HTMLDivElement>, 'title'> {
  appBar?: ComponentType<AppBarProps>;
  classes?: any;
  className?: string;
  error?: ComponentType<{
    error?: Error;
    errorInfo?: ErrorInfo;
    title?: string | ReactElement<any>;
  }>;
  menu?: ComponentType<MenuProps>;
  notification?: ComponentType;
  sidebar?: ComponentType<{ children: JSX.Element }>;
  theme?: ThemeOptions;
}

export interface LayoutState {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

interface LayoutWithoutThemeProps extends RouteComponentProps, Omit<LayoutProps, 'theme'> {
  open?: boolean;
}

const mapStateToProps = (state) => ({
  open: state.admin.ui.sidebarOpen,
});

const EnhancedLayout = compose(
  connect(
    mapStateToProps,
    {}, // Avoid connect passing dispatch in props
  ),
  withRouter,
  withStyles(styles, { name: 'RaLayout' }),
)(LayoutWithoutTheme);

const Layout = ({ theme: themeOverride = defaultTheme, ...props }: LayoutProps): JSX.Element => {
  const themeProp = useRef(themeOverride);
  const [theme, setTheme] = useState(() => createMuiTheme(themeOverride));

  useEffect(() => {
    if (themeProp.current !== themeOverride) {
      themeProp.current = themeOverride;
      setTheme(createMuiTheme(themeOverride));
    }
  }, [themeOverride, themeProp, theme, setTheme]);

  return (
    <ThemeProvider theme={theme}>
      <EnhancedLayout {...props} />
    </ThemeProvider>
  );
};

export default Layout;
