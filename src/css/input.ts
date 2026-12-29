import { css } from "lit";

export default css`
  input:not([type="range"]),
  select {
    box-sizing: border-box;
    min-width: 0;
    max-width: 100%;
    height: 36px;
    padding: 0 8px;
    font-size: 14px;
    color: inherit;
    background-color: Field;
    border: 1px solid rgba(127, 127, 127, 0.5);
    border-radius: 8px;
  }
  input[type="text"],
  input[type="password"] {
    flex: 1;
  }
  input[type="number"] {
    width: 80px;
  }
  input[type="color"] {
    width: 56px;
    padding: 4px;
  }
  /* Phones zoom in on a box with text smaller than 16px */
  @media (max-width: 1024px) {
    input:not([type="range"]),
    select {
      font-size: 16px;
    }
  }
`;
