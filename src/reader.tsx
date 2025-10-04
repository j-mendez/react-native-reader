import React, { PureComponent } from "react";
import { View } from "react-native";
import HTMLView from "react-native-fast-htmlview";
import cleanHtml from "clean-html-js";
import { Body, Loader } from "./components";
import { styles } from "./styles/main";
import type { State, Props } from "./types";

class ReadabilityView extends PureComponent<Props, State> {
  private mounted = false;

  constructor(props: Props) {
    super(props);
    this.parseHtml = this.parseHtml.bind(this);
    this.state = {
      cleanHtmlSource: undefined,
    } as any;
  }

  componentDidMount() {
    this.mounted = true;
    this.parseHtml();
  }

  componentDidUpdate(prevProps: Props) {
    if (prevProps.url !== this.props.url || prevProps.html !== this.props.html) {
      this.parseHtml();
    }
  }

  componentWillUnmount() {
    this.mounted = false;
  }

private async parseHtml() {
  const { url, html, config } = this.props;
  let source: string | undefined;

  try {
    if (html && html.trim().length > 0) {
      const article: any = await cleanHtml(html, url, config);
      source = article && typeof article.content === "string" ? article.content : undefined;
    } else {
      source = undefined;
    }
  } catch (e) {
    console.warn("Error cleaning HTML:", e);
    source = html;
  }

  if (this.mounted) {
    this.setState({ cleanHtmlSource: source });
  }
}

  render() {
    const { cleanHtmlSource } = this.state as any;
    const props = { ...this.props, styles };

    return (
      <View style={[styles.flex, this.props.containerStyle]}>
        {!cleanHtmlSource ? (
          <Loader {...props} />
        ) : (
          <Body {...props}>
            <HTMLView value={cleanHtmlSource} {...this.props} />
          </Body>
        )}
      </View>
    );
  }
}

export default ReadabilityView;