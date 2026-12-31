import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error && error.message ? error.message : 'An unexpected rendering error occurred.',
    };
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
    if (typeof this.props.onReset === 'function') {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f8f6ee] px-4 py-12 text-[#163a28]">
          <div className="mx-auto max-w-xl rounded-xl border border-[#e09992] bg-[#fffdf8] p-6">
            <h1 className="text-base font-bold text-[#7a1e16]">
              BriefReady could not display this review
            </h1>
            <p className="mt-2 text-sm text-[#3f5748]">
              Details: {this.state.message}
            </p>
            <p className="mt-2 text-sm text-[#3f5748]">
              Your pasted text stays in this browser only and was not sent anywhere. Clear the current input and try pasting the request again.
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="mt-4 rounded-lg border border-[#65a30d] bg-[#84cc16] px-4 py-2 text-sm font-semibold text-[#1a2e05] hover:bg-[#a3e635]"
            >
              Reset and try again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
