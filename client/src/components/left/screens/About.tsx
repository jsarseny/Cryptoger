import React from "react";
import renderText from "../../common/helpers/renderText";

import "./About.scss";

const About: React.FC = () => {
    const bottomText = renderText("Made with ❤️ in 🇷🇺", ["escape_html", "emoji"]);

    return (
        <div className="About">
            <div className="infoblock">
                <div className="title">Contact Me</div>
                <div className="contact-grid">
                    <a className="contact-anchor" href="https://github.com/jsarseny" target="_blank">
                        <div className="icon">
                            <i className="uil uil-github" />
                        </div>
                        <div className="text">GitHub</div>
                    </a>
                    <a className="contact-anchor" href="https://t.me/jsarseny" target="_blank">
                        <div className="icon">
                            <i className="uil uil-telegram" />
                        </div>
                        <div className="text">Telegram</div>
                    </a>
                    <a className="contact-anchor" href="https://vk.com/js.arseny" target="_blank">
                        <div className="icon">
                            <i className="uil uil-vk" />
                        </div>
                        <div className="text">VK</div>
                    </a>
                    <a className="contact-anchor" href="https://instagram.com/arseny.js" target="_blank">
                        <div className="icon">
                            <i className="uil uil-instagram" />
                        </div>
                        <div className="text">Instagram</div>
                    </a>
                    <a className="contact-anchor full" href="mailto:arseny.ek2313@gmail.com" target="_blank">
                        <div className="icon">
                            <i className="uil uil-at" />
                        </div>
                        <div className="text">E-Mail</div>
                    </a>
                </div>
            </div>
            <div className="infoblock">
                <div className="about-central-snapshot">
                    <span>{bottomText}</span>
                </div>
            </div>
        </div>
    );
}

export default About;