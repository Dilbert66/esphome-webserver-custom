import { css } from "lit";

export default css`
  .tab-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 32px;
    margin: 20px 4px 8px;
    font-weight: 600;
    user-select: none;
  }
  .tab-container {
    overflow: hidden;
    border: 1px solid rgba(127, 127, 127, 0.25);
    border-radius: 12px;
    background-color: rgba(127, 127, 127, 0.05);
  }
`;
