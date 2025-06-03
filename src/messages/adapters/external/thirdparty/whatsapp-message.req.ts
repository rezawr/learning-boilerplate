import { ButtonType } from '../../database/entities/main/whatsapp-message-template-button.entity';
import {
  Format,
  Type,
} from '../../database/entities/main/whatsapp-message-template-component.entity';

interface TemplateComponent {
  type: Type;
  text: string;
  format?: Format; // Format doesnt applicable is the type is not header
  example?: ExampleText;
  buttons?: Button[];
}

interface ExampleText {
  header_text?: string[];
  header_handle?: string[];
  body_text?: string[] | string[][]; // Can be either a 1-dimensional array (for a single set of strings) or a 2-dimensional array (for multiple sets of strings)
}

interface Button {
  type: ButtonType;
  text: string;
  phone_number?: string; // is need if the button type is phone number
  url?: string; // is need if the button type is url
  example?: string[]; // example is only used if in the url contains variable
}

export { TemplateComponent, Button };
