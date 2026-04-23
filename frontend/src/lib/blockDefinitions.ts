import * as Blockly from 'blockly';

const COLORS = {
  goal: '#4A5D44',
  feature: '#7A8B6F',
  constraint: '#C4A46C',
  test: '#5C4033',
  deploy: '#8B6914',
};

export function registerBlocks() {
  Blockly.Blocks['nugget_goal'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('🎯 목표:')
        .appendField(new Blockly.FieldTextInput('나의 멋진 프로젝트'), 'GOAL');
      this.appendDummyInput()
        .appendField('📝 설명:')
        .appendField(new Blockly.FieldTextInput('어떤 걸 만들고 싶은지 적어봐!'), 'DESCRIPTION');
      this.appendDummyInput()
        .appendField('🛠️ 도구:')
        .appendField(new Blockly.FieldDropdown([
          ['자동 (HTML/CSS/JS)', 'vanilla'],
          ['p5.js (그림/예술)', 'p5'],
          ['Phaser (게임)', 'phaser'],
          ['없음 (로직만)', 'none'],
        ]), 'FRAMEWORK');
      this.appendStatementInput('REQUIREMENTS')
        .appendField('필요한 것들:');
      this.setColour(COLORS.goal);
      this.setTooltip('프로젝트의 큰 목표를 정해봐! 모든 건 여기서 시작해.');
      this.setDeletable(false);
    },
  };

  Blockly.Blocks['feature'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('✨ 기능:')
        .appendField(new Blockly.FieldTextInput('이런 게 있으면 좋겠어...'), 'DESCRIPTION');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(COLORS.feature);
      this.setTooltip('프로젝트에 넣고 싶은 기능을 적어봐!');
    },
  };

  Blockly.Blocks['constraint'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('🔒 규칙:')
        .appendField(new Blockly.FieldTextInput('꼭 이렇게 해야 해...'), 'DESCRIPTION');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(COLORS.constraint);
      this.setTooltip('프로젝트가 꼭 지켜야 하는 규칙이야!');
    },
  };

  Blockly.Blocks['when_then'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('🧪 만약:')
        .appendField(new Blockly.FieldTextInput('버튼을 누르면'), 'WHEN');
      this.appendDummyInput()
        .appendField('  그러면:')
        .appendField(new Blockly.FieldTextInput('숫자가 올라가야 해'), 'THEN');
      this.setPreviousStatement(true);
      this.setNextStatement(true);
      this.setColour(COLORS.test);
      this.setTooltip('테스트: 이렇게 하면 저렇게 되어야 해!');
    },
  };

  Blockly.Blocks['deploy_web'] = {
    init(this: Blockly.Block) {
      this.appendDummyInput()
        .appendField('🚀 발사:')
        .appendField(new Blockly.FieldDropdown([
          ['웹 미리보기', 'web'],
          ['콘솔 출력', 'console'],
        ]), 'TARGET');
      this.setPreviousStatement(true);
      this.setColour(COLORS.deploy);
      this.setTooltip('완성된 프로젝트를 어디서 볼 수 있게 할까?');
    },
  };
}

export function getToolbox(): Blockly.utils.toolbox.ToolboxDefinition {
  return {
    kind: 'categoryToolbox',
    contents: [
      {
        kind: 'category',
        name: '🎯 목표',
        colour: COLORS.goal,
        contents: [{ kind: 'block', type: 'nugget_goal' }],
      },
      {
        kind: 'category',
        name: '✨ 기능',
        colour: COLORS.feature,
        contents: [{ kind: 'block', type: 'feature' }],
      },
      {
        kind: 'category',
        name: '🔒 규칙',
        colour: COLORS.constraint,
        contents: [{ kind: 'block', type: 'constraint' }],
      },
      {
        kind: 'category',
        name: '🧪 테스트',
        colour: COLORS.test,
        contents: [{ kind: 'block', type: 'when_then' }],
      },
      {
        kind: 'category',
        name: '🚀 발사',
        colour: COLORS.deploy,
        contents: [{ kind: 'block', type: 'deploy_web' }],
      },
    ],
  };
}

export function getStarterWorkspace(): object {
  return {
    blocks: {
      languageVersion: 0,
      blocks: [
        {
          type: 'nugget_goal',
          x: 30,
          y: 30,
          fields: {
            GOAL: '클릭 카운터',
            DESCRIPTION: '알록달록 예쁜 버튼으로 숫자를 세는 앱',
            FRAMEWORK: 'vanilla',
          },
          inputs: {
            REQUIREMENTS: {
              block: {
                type: 'feature',
                fields: { DESCRIPTION: '누르면 반응하는 큰 버튼' },
                next: {
                  block: {
                    type: 'feature',
                    fields: { DESCRIPTION: '지금까지 몇 번 눌렀는지 보여주는 숫자판' },
                    next: {
                      block: {
                        type: 'when_then',
                        fields: {
                          WHEN: '버튼을 누르면',
                          THEN: '숫자가 1 올라가야 해',
                        },
                        next: {
                          block: {
                            type: 'deploy_web',
                            fields: { TARGET: 'web' },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      ],
    },
  };
}
